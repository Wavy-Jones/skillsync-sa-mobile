from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import List, Optional
from datetime import datetime
from app.db.base import get_db
from app.models.user import User
from app.models.employer import EmployerProfile
from app.models.job import Job, JobStatus
from app.schemas.job import (
    JobCreate,
    JobUpdate,
    JobResponse,
    JobWithEmployerResponse,
    JobSearchFilters
)
from app.api.dependencies.auth import get_current_employer, get_current_user

router = APIRouter()


@router.post("/", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
async def create_job(
    job_data: JobCreate,
    current_user: User = Depends(get_current_employer),
    db: Session = Depends(get_db)
):
    """
    Create a new job posting.
    Only employers can create jobs.
    Checks if employer has available free posts or active subscription.
    """
    # Get employer profile
    employer_profile = db.query(EmployerProfile).filter(
        EmployerProfile.user_id == current_user.id
    ).first()
    
    if not employer_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employer profile not found. Please create your profile first."
        )
    
    # Check if employer can post (Phase 1 - free for now, Phase 2 will enforce limits)
    # For MVP, we'll allow all posts but track the count
    if employer_profile.subscription_tier == "free" and employer_profile.free_posts_remaining <= 0:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You have used all your free job posts for this month. Please upgrade your plan."
        )
    
    # Create new job
    new_job = Job(
        employer_id=employer_profile.id,
        status=JobStatus.OPEN,
        **job_data.model_dump()
    )
    
    db.add(new_job)
    
    # Decrement free posts if on free tier
    if employer_profile.subscription_tier == "free":
        employer_profile.free_posts_remaining -= 1
    
    db.commit()
    db.refresh(new_job)
    
    return JobResponse.model_validate(new_job)


@router.get("/", response_model=List[JobWithEmployerResponse])
async def search_jobs(
    query: Optional[str] = Query(None, description="Search in job title and description"),
    category: Optional[str] = Query(None, description="Filter by job category"),
    job_type: Optional[str] = Query(None, description="Filter by job type"),
    province: Optional[str] = Query(None, description="Filter by province"),
    city: Optional[str] = Query(None, description="Filter by city"),
    qualification_required: Optional[bool] = Query(None, description="Filter by qualification requirement"),
    is_remote: Optional[bool] = Query(None, description="Filter remote jobs"),
    is_featured: Optional[bool] = Query(None, description="Show only featured jobs"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    db: Session = Depends(get_db)
):
    """
    Search and filter jobs.
    Public endpoint - anyone can search jobs.
    """
    # Base query - only show open jobs
    jobs_query = db.query(Job).filter(Job.status == JobStatus.OPEN)
    
    # Apply filters
    if query:
        search_term = f"%{query}%"
        jobs_query = jobs_query.filter(
            or_(
                Job.title.ilike(search_term),
                Job.description.ilike(search_term)
            )
        )
    
    if category:
        jobs_query = jobs_query.filter(Job.category == category)
    
    if job_type:
        jobs_query = jobs_query.filter(Job.job_type == job_type)
    
    if province:
        jobs_query = jobs_query.filter(Job.province == province)
    
    if city:
        jobs_query = jobs_query.filter(Job.city == city)
    
    if qualification_required is not None:
        jobs_query = jobs_query.filter(Job.qualification_required == qualification_required)
    
    if is_remote is not None:
        jobs_query = jobs_query.filter(Job.is_remote == is_remote)
    
    if is_featured:
        jobs_query = jobs_query.filter(
            and_(
                Job.is_featured == True,
                Job.featured_until > datetime.utcnow()
            )
        )
    
    # Order: featured first, then by posted date (newest first)
    jobs_query = jobs_query.order_by(
        Job.is_featured.desc(),
        Job.posted_date.desc()
    )
    
    # Pagination
    offset = (page - 1) * page_size
    jobs = jobs_query.offset(offset).limit(page_size).all()
    
    # Enrich with employer information
    results = []
    for job in jobs:
        employer = db.query(EmployerProfile).filter(
            EmployerProfile.id == job.employer_id
        ).first()
        
        job_dict = JobResponse.model_validate(job).model_dump()
        job_dict["employer_name"] = employer.company_name if employer else "Unknown"
        job_dict["employer_verified"] = employer.is_verified if employer else False
        
        results.append(JobWithEmployerResponse(**job_dict))
    
    return results


@router.get("/my-jobs", response_model=List[JobResponse])
async def get_my_jobs(
    status: Optional[JobStatus] = Query(None, description="Filter by job status"),
    current_user: User = Depends(get_current_employer),
    db: Session = Depends(get_db)
):
    """
    Get all jobs posted by current employer.
    """
    # Get employer profile
    employer_profile = db.query(EmployerProfile).filter(
        EmployerProfile.user_id == current_user.id
    ).first()
    
    if not employer_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employer profile not found"
        )
    
    # Query jobs
    jobs_query = db.query(Job).filter(Job.employer_id == employer_profile.id)
    
    if status:
        jobs_query = jobs_query.filter(Job.status == status)
    
    jobs = jobs_query.order_by(Job.posted_date.desc()).all()
    
    return [JobResponse.model_validate(job) for job in jobs]


@router.get("/{job_id}", response_model=JobWithEmployerResponse)
async def get_job(
    job_id: int,
    db: Session = Depends(get_db)
):
    """
    Get job details by ID.
    Public endpoint - increments view count.
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    
    # Increment view count
    job.view_count += 1
    db.commit()
    db.refresh(job)
    
    # Get employer info
    employer = db.query(EmployerProfile).filter(
        EmployerProfile.id == job.employer_id
    ).first()
    
    job_dict = JobResponse.model_validate(job).model_dump()
    job_dict["employer_name"] = employer.company_name if employer else "Unknown"
    job_dict["employer_verified"] = employer.is_verified if employer else False
    
    return JobWithEmployerResponse(**job_dict)


@router.put("/{job_id}", response_model=JobResponse)
async def update_job(
    job_id: int,
    job_data: JobUpdate,
    current_user: User = Depends(get_current_employer),
    db: Session = Depends(get_db)
):
    """
    Update job posting.
    Only the employer who created the job can update it.
    """
    # Get employer profile
    employer_profile = db.query(EmployerProfile).filter(
        EmployerProfile.user_id == current_user.id
    ).first()
    
    if not employer_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employer profile not found"
        )
    
    # Get job and verify ownership
    job = db.query(Job).filter(
        and_(
            Job.id == job_id,
            Job.employer_id == employer_profile.id
        )
    ).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found or you don't have permission to update it"
        )
    
    # Update job fields
    update_data = job_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(job, field, value)
    
    db.commit()
    db.refresh(job)
    
    return JobResponse.model_validate(job)


@router.delete("/{job_id}")
async def delete_job(
    job_id: int,
    current_user: User = Depends(get_current_employer),
    db: Session = Depends(get_db)
):
    """
    Delete job posting.
    Only the employer who created the job can delete it.
    """
    # Get employer profile
    employer_profile = db.query(EmployerProfile).filter(
        EmployerProfile.user_id == current_user.id
    ).first()
    
    if not employer_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employer profile not found"
        )
    
    # Get job and verify ownership
    job = db.query(Job).filter(
        and_(
            Job.id == job_id,
            Job.employer_id == employer_profile.id
        )
    ).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found or you don't have permission to delete it"
        )
    
    db.delete(job)
    db.commit()
    
    return {"message": "Job deleted successfully"}


@router.post("/{job_id}/close")
async def close_job(
    job_id: int,
    current_user: User = Depends(get_current_employer),
    db: Session = Depends(get_db)
):
    """
    Close job posting (mark as filled/closed).
    """
    # Get employer profile
    employer_profile = db.query(EmployerProfile).filter(
        EmployerProfile.user_id == current_user.id
    ).first()
    
    if not employer_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employer profile not found"
        )
    
    # Get job and verify ownership
    job = db.query(Job).filter(
        and_(
            Job.id == job_id,
            Job.employer_id == employer_profile.id
        )
    ).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found or you don't have permission to close it"
        )
    
    job.status = JobStatus.CLOSED
    job.closed_date = datetime.utcnow()
    db.commit()
    
    return {"message": "Job closed successfully"}

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List
from app.db.base import get_db
from app.models.user import User
from app.models.job_seeker import JobSeekerProfile
from app.models.employer import EmployerProfile
from app.models.job import Job, JobStatus
from app.models.application import Application, ApplicationStatus
from app.schemas.application import (
    ApplicationCreate,
    ApplicationStatusUpdate,
    ApplicationResponse,
    ApplicationWithJobResponse,
    ApplicationWithSeekerResponse
)
from app.api.dependencies.auth import get_current_seeker, get_current_employer, get_current_user

router = APIRouter()


@router.post("/", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
async def apply_for_job(
    application_data: ApplicationCreate,
    current_user: User = Depends(get_current_seeker),
    db: Session = Depends(get_db)
):
    """
    Apply for a job.
    Only job seekers can apply.
    Cannot apply for the same job twice.
    """
    # Get seeker profile
    seeker_profile = db.query(JobSeekerProfile).filter(
        JobSeekerProfile.user_id == current_user.id
    ).first()
    
    if not seeker_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job seeker profile not found. Please create your profile first."
        )
    
    # Check if job exists and is open
    job = db.query(Job).filter(Job.id == application_data.job_id).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    
    if job.status != JobStatus.OPEN:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This job is no longer accepting applications"
        )
    
    # Check if already applied
    existing_application = db.query(Application).filter(
        and_(
            Application.job_id == application_data.job_id,
            Application.seeker_id == seeker_profile.id
        )
    ).first()
    
    if existing_application:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already applied for this job"
        )
    
    # Create application
    new_application = Application(
        job_id=application_data.job_id,
        seeker_id=seeker_profile.id,
        cover_letter=application_data.cover_letter,
        resume_url=seeker_profile.resume_url,  # Use profile resume by default
        status=ApplicationStatus.PENDING
    )
    
    db.add(new_application)
    
    # Increment job application count
    job.application_count += 1
    
    db.commit()
    db.refresh(new_application)
    
    return ApplicationResponse.model_validate(new_application)


@router.get("/my-applications", response_model=List[ApplicationWithJobResponse])
async def get_my_applications(
    current_user: User = Depends(get_current_seeker),
    db: Session = Depends(get_db)
):
    """
    Get all applications submitted by current job seeker.
    """
    # Get seeker profile
    seeker_profile = db.query(JobSeekerProfile).filter(
        JobSeekerProfile.user_id == current_user.id
    ).first()
    
    if not seeker_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job seeker profile not found"
        )
    
    # Get applications
    applications = db.query(Application).filter(
        Application.seeker_id == seeker_profile.id
    ).order_by(Application.applied_date.desc()).all()
    
    # Enrich with job details
    results = []
    for app in applications:
        job = db.query(Job).filter(Job.id == app.job_id).first()
        employer = db.query(EmployerProfile).filter(EmployerProfile.id == job.employer_id).first() if job else None
        
        app_dict = ApplicationResponse.model_validate(app).model_dump()
        app_dict["job_title"] = job.title if job else "Unknown"
        app_dict["job_company"] = employer.company_name if employer else "Unknown"
        app_dict["job_location"] = f"{job.city}, {job.province}" if job else "Unknown"
        
        results.append(ApplicationWithJobResponse(**app_dict))
    
    return results


@router.get("/job/{job_id}", response_model=List[ApplicationWithSeekerResponse])
async def get_job_applications(
    job_id: int,
    current_user: User = Depends(get_current_employer),
    db: Session = Depends(get_db)
):
    """
    Get all applications for a specific job.
    Only the employer who posted the job can view its applications.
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
    
    # Verify job ownership
    job = db.query(Job).filter(
        and_(
            Job.id == job_id,
            Job.employer_id == employer_profile.id
        )
    ).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found or you don't have permission to view its applications"
        )
    
    # Get applications
    applications = db.query(Application).filter(
        Application.job_id == job_id
    ).order_by(Application.applied_date.desc()).all()
    
    # Enrich with seeker details
    results = []
    for app in applications:
        seeker = db.query(JobSeekerProfile).filter(
            JobSeekerProfile.id == app.seeker_id
        ).first()
        
        seeker_user = db.query(User).filter(
            User.id == seeker.user_id
        ).first() if seeker else None
        
        app_dict = ApplicationResponse.model_validate(app).model_dump()
        app_dict["seeker_name"] = seeker.full_name if seeker else "Unknown"
        app_dict["seeker_phone"] = seeker.phone if seeker else "Unknown"
        app_dict["seeker_email"] = seeker_user.email if seeker_user else "Unknown"
        app_dict["seeker_experience_level"] = seeker.experience_level.value if seeker else "Unknown"
        app_dict["employer_notes"] = app.employer_notes
        
        results.append(ApplicationWithSeekerResponse(**app_dict))
    
    return results


@router.get("/{application_id}", response_model=ApplicationResponse)
async def get_application(
    application_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get application details.
    Accessible by the applicant or the employer who posted the job.
    """
    application = db.query(Application).filter(
        Application.id == application_id
    ).first()
    
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found"
        )
    
    # Check permissions
    seeker_profile = db.query(JobSeekerProfile).filter(
        JobSeekerProfile.user_id == current_user.id
    ).first()
    
    employer_profile = db.query(EmployerProfile).filter(
        EmployerProfile.user_id == current_user.id
    ).first()
    
    job = db.query(Job).filter(Job.id == application.job_id).first()
    
    # User must be either the applicant or the job owner
    is_applicant = seeker_profile and application.seeker_id == seeker_profile.id
    is_job_owner = employer_profile and job and job.employer_id == employer_profile.id
    
    if not (is_applicant or is_job_owner):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to view this application"
        )
    
    return ApplicationResponse.model_validate(application)


@router.put("/{application_id}/status", response_model=ApplicationResponse)
async def update_application_status(
    application_id: int,
    status_update: ApplicationStatusUpdate,
    current_user: User = Depends(get_current_employer),
    db: Session = Depends(get_db)
):
    """
    Update application status.
    Only the employer who posted the job can update application status.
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
    
    # Get application
    application = db.query(Application).filter(
        Application.id == application_id
    ).first()
    
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found"
        )
    
    # Verify job ownership
    job = db.query(Job).filter(
        and_(
            Job.id == application.job_id,
            Job.employer_id == employer_profile.id
        )
    ).first()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to update this application"
        )
    
    # Update status
    application.status = status_update.status
    if status_update.employer_notes:
        application.employer_notes = status_update.employer_notes
    
    db.commit()
    db.refresh(application)
    
    return ApplicationResponse.model_validate(application)


@router.delete("/{application_id}")
async def withdraw_application(
    application_id: int,
    current_user: User = Depends(get_current_seeker),
    db: Session = Depends(get_db)
):
    """
    Withdraw application (job seeker can withdraw their own application).
    """
    # Get seeker profile
    seeker_profile = db.query(JobSeekerProfile).filter(
        JobSeekerProfile.user_id == current_user.id
    ).first()
    
    if not seeker_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job seeker profile not found"
        )
    
    # Get application and verify ownership
    application = db.query(Application).filter(
        and_(
            Application.id == application_id,
            Application.seeker_id == seeker_profile.id
        )
    ).first()
    
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found or you don't have permission to withdraw it"
        )
    
    # Update status to withdrawn instead of deleting
    application.status = ApplicationStatus.WITHDRAWN
    db.commit()
    
    return {"message": "Application withdrawn successfully"}

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import Optional
from app.db.base import get_db
from app.models.user import User
from app.models.job_seeker import JobSeekerProfile
from app.schemas.job_seeker import (
    JobSeekerProfileCreate,
    JobSeekerProfileUpdate,
    JobSeekerProfileResponse
)
from app.api.dependencies.auth import get_current_seeker

router = APIRouter()


@router.post("/", response_model=JobSeekerProfileResponse, status_code=status.HTTP_201_CREATED)
async def create_profile(
    profile_data: JobSeekerProfileCreate,
    current_user: User = Depends(get_current_seeker),
    db: Session = Depends(get_db)
):
    """
    Create job seeker profile.
    Only job seekers can create a seeker profile.
    """
    # Check if profile already exists
    existing_profile = db.query(JobSeekerProfile).filter(
        JobSeekerProfile.user_id == current_user.id
    ).first()
    
    if existing_profile:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Profile already exists. Use PUT to update."
        )
    
    # Create new profile
    new_profile = JobSeekerProfile(
        user_id=current_user.id,
        **profile_data.model_dump()
    )
    
    db.add(new_profile)
    db.commit()
    db.refresh(new_profile)
    
    return JobSeekerProfileResponse.model_validate(new_profile)


@router.get("/me", response_model=JobSeekerProfileResponse)
async def get_my_profile(
    current_user: User = Depends(get_current_seeker),
    db: Session = Depends(get_db)
):
    """
    Get current user's job seeker profile.
    """
    profile = db.query(JobSeekerProfile).filter(
        JobSeekerProfile.user_id == current_user.id
    ).first()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found. Please create your profile first."
        )
    
    return JobSeekerProfileResponse.model_validate(profile)


@router.get("/{profile_id}", response_model=JobSeekerProfileResponse)
async def get_profile(
    profile_id: int,
    db: Session = Depends(get_db)
):
    """
    Get job seeker profile by ID.
    Public endpoint - employers can view seeker profiles.
    """
    profile = db.query(JobSeekerProfile).filter(
        JobSeekerProfile.id == profile_id
    ).first()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )
    
    return JobSeekerProfileResponse.model_validate(profile)


@router.put("/me", response_model=JobSeekerProfileResponse)
async def update_my_profile(
    profile_data: JobSeekerProfileUpdate,
    current_user: User = Depends(get_current_seeker),
    db: Session = Depends(get_db)
):
    """
    Update current user's job seeker profile.
    """
    profile = db.query(JobSeekerProfile).filter(
        JobSeekerProfile.user_id == current_user.id
    ).first()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found. Please create your profile first."
        )
    
    # Update profile fields
    update_data = profile_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(profile, field, value)
    
    db.commit()
    db.refresh(profile)
    
    return JobSeekerProfileResponse.model_validate(profile)


@router.delete("/me")
async def delete_my_profile(
    current_user: User = Depends(get_current_seeker),
    db: Session = Depends(get_db)
):
    """
    Delete current user's job seeker profile.
    """
    profile = db.query(JobSeekerProfile).filter(
        JobSeekerProfile.user_id == current_user.id
    ).first()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )
    
    db.delete(profile)
    db.commit()
    
    return {"message": "Profile deleted successfully"}

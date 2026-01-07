from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.base import get_db
from app.models.user import User
from app.models.employer import EmployerProfile
from app.schemas.employer import (
    EmployerProfileCreate,
    EmployerProfileUpdate,
    EmployerProfileResponse
)
from app.api.dependencies.auth import get_current_employer

router = APIRouter()


@router.post("/", response_model=EmployerProfileResponse, status_code=status.HTTP_201_CREATED)
async def create_profile(
    profile_data: EmployerProfileCreate,
    current_user: User = Depends(get_current_employer),
    db: Session = Depends(get_db)
):
    """
    Create employer profile.
    Only employers can create an employer profile.
    """
    # Check if profile already exists
    existing_profile = db.query(EmployerProfile).filter(
        EmployerProfile.user_id == current_user.id
    ).first()
    
    if existing_profile:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Profile already exists. Use PUT to update."
        )
    
    # Create new profile with default subscription settings
    new_profile = EmployerProfile(
        user_id=current_user.id,
        subscription_tier="free",
        free_posts_remaining=2,  # Free tier gets 2 posts per month
        **profile_data.model_dump()
    )
    
    db.add(new_profile)
    db.commit()
    db.refresh(new_profile)
    
    return EmployerProfileResponse.model_validate(new_profile)


@router.get("/me", response_model=EmployerProfileResponse)
async def get_my_profile(
    current_user: User = Depends(get_current_employer),
    db: Session = Depends(get_db)
):
    """
    Get current user's employer profile.
    """
    profile = db.query(EmployerProfile).filter(
        EmployerProfile.user_id == current_user.id
    ).first()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found. Please create your profile first."
        )
    
    return EmployerProfileResponse.model_validate(profile)


@router.get("/{profile_id}", response_model=EmployerProfileResponse)
async def get_profile(
    profile_id: int,
    db: Session = Depends(get_db)
):
    """
    Get employer profile by ID.
    Public endpoint - anyone can view employer profiles.
    """
    profile = db.query(EmployerProfile).filter(
        EmployerProfile.id == profile_id
    ).first()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )
    
    return EmployerProfileResponse.model_validate(profile)


@router.put("/me", response_model=EmployerProfileResponse)
async def update_my_profile(
    profile_data: EmployerProfileUpdate,
    current_user: User = Depends(get_current_employer),
    db: Session = Depends(get_db)
):
    """
    Update current user's employer profile.
    """
    profile = db.query(EmployerProfile).filter(
        EmployerProfile.user_id == current_user.id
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
    
    return EmployerProfileResponse.model_validate(profile)


@router.delete("/me")
async def delete_my_profile(
    current_user: User = Depends(get_current_employer),
    db: Session = Depends(get_db)
):
    """
    Delete current user's employer profile.
    Note: This will also delete all associated jobs due to cascade delete.
    """
    profile = db.query(EmployerProfile).filter(
        EmployerProfile.user_id == current_user.id
    ).first()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )
    
    db.delete(profile)
    db.commit()
    
    return {"message": "Profile deleted successfully"}

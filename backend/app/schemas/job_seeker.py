from pydantic import BaseModel, Field
from typing import Optional
from app.models.job_seeker import ExperienceLevel


# Base schema
class JobSeekerProfileBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=255)
    phone: str = Field(..., min_length=10, max_length=20)
    province: str = Field(..., max_length=100)
    city: str = Field(..., max_length=100)
    suburb: Optional[str] = Field(None, max_length=100)
    bio: Optional[str] = None
    skills: Optional[str] = None
    experience_level: ExperienceLevel = ExperienceLevel.ENTRY
    has_qualification: bool = False
    qualification_details: Optional[str] = None
    max_commute_distance: int = Field(25, ge=0, le=500)


# Request schemas
class JobSeekerProfileCreate(JobSeekerProfileBase):
    pass


class JobSeekerProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=255)
    phone: Optional[str] = Field(None, min_length=10, max_length=20)
    province: Optional[str] = Field(None, max_length=100)
    city: Optional[str] = Field(None, max_length=100)
    suburb: Optional[str] = Field(None, max_length=100)
    bio: Optional[str] = None
    skills: Optional[str] = None
    experience_level: Optional[ExperienceLevel] = None
    has_qualification: Optional[bool] = None
    qualification_details: Optional[str] = None
    max_commute_distance: Optional[int] = Field(None, ge=0, le=500)


# Response schemas
class JobSeekerProfileResponse(JobSeekerProfileBase):
    id: int
    user_id: int
    resume_url: Optional[str] = None
    profile_picture_url: Optional[str] = None
    
    class Config:
        from_attributes = True

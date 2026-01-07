from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from app.models.application import ApplicationStatus


# Base schema
class ApplicationBase(BaseModel):
    cover_letter: Optional[str] = Field(None, max_length=2000)


# Request schemas
class ApplicationCreate(ApplicationBase):
    job_id: int = Field(..., gt=0)


class ApplicationUpdate(BaseModel):
    cover_letter: Optional[str] = Field(None, max_length=2000)
    status: Optional[ApplicationStatus] = None
    employer_notes: Optional[str] = None


class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus
    employer_notes: Optional[str] = None


# Response schemas
class ApplicationResponse(ApplicationBase):
    id: int
    job_id: int
    seeker_id: int
    status: ApplicationStatus
    applied_date: datetime
    updated_date: Optional[datetime] = None
    resume_url: Optional[str] = None
    
    class Config:
        from_attributes = True


# With job details for seeker view
class ApplicationWithJobResponse(ApplicationResponse):
    job_title: str
    job_company: str
    job_location: str
    
    class Config:
        from_attributes = True


# With seeker details for employer view
class ApplicationWithSeekerResponse(ApplicationResponse):
    seeker_name: str
    seeker_phone: str
    seeker_email: str
    seeker_experience_level: str
    employer_notes: Optional[str] = None
    
    class Config:
        from_attributes = True

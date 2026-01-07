from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from decimal import Decimal
from app.models.job import JobType, JobCategory, JobStatus


# Base schema
class JobBase(BaseModel):
    title: str = Field(..., min_length=5, max_length=255)
    description: str = Field(..., min_length=20)
    category: JobCategory
    job_type: JobType
    duration: Optional[str] = Field(None, max_length=100)
    start_date: Optional[str] = Field(None, max_length=100)
    province: str = Field(..., max_length=100)
    city: str = Field(..., max_length=100)
    suburb: Optional[str] = Field(None, max_length=100)
    exact_address: Optional[str] = None
    is_remote: bool = False
    qualification_required: bool = False
    qualification_details: Optional[str] = None
    salary_min: Optional[Decimal] = Field(None, ge=0)
    salary_max: Optional[Decimal] = Field(None, ge=0)
    salary_period: Optional[str] = Field(None, max_length=50)
    requirements: Optional[str] = None
    responsibilities: Optional[str] = None


# Request schemas
class JobCreate(JobBase):
    pass


class JobUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=5, max_length=255)
    description: Optional[str] = Field(None, min_length=20)
    category: Optional[JobCategory] = None
    job_type: Optional[JobType] = None
    duration: Optional[str] = Field(None, max_length=100)
    start_date: Optional[str] = Field(None, max_length=100)
    province: Optional[str] = Field(None, max_length=100)
    city: Optional[str] = Field(None, max_length=100)
    suburb: Optional[str] = Field(None, max_length=100)
    exact_address: Optional[str] = None
    is_remote: Optional[bool] = None
    qualification_required: Optional[bool] = None
    qualification_details: Optional[str] = None
    salary_min: Optional[Decimal] = Field(None, ge=0)
    salary_max: Optional[Decimal] = Field(None, ge=0)
    salary_period: Optional[str] = Field(None, max_length=50)
    requirements: Optional[str] = None
    responsibilities: Optional[str] = None
    status: Optional[JobStatus] = None


# Response schemas
class JobResponse(JobBase):
    id: int
    employer_id: int
    status: JobStatus
    is_featured: bool
    featured_until: Optional[datetime] = None
    posted_date: datetime
    deadline: Optional[datetime] = None
    view_count: int
    application_count: int
    
    class Config:
        from_attributes = True


# For job listings with employer info
class JobWithEmployerResponse(JobResponse):
    employer_name: str
    employer_verified: bool
    
    class Config:
        from_attributes = True


# Job search filters
class JobSearchFilters(BaseModel):
    query: Optional[str] = None
    category: Optional[JobCategory] = None
    job_type: Optional[JobType] = None
    province: Optional[str] = None
    city: Optional[str] = None
    qualification_required: Optional[bool] = None
    salary_min: Optional[Decimal] = None
    salary_max: Optional[Decimal] = None
    is_remote: Optional[bool] = None
    is_featured: Optional[bool] = None
    page: int = Field(1, ge=1)
    page_size: int = Field(20, ge=1, le=100)

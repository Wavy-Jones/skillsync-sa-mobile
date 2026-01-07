from pydantic import BaseModel, Field, HttpUrl
from typing import Optional
from datetime import datetime


# Base schema
class EmployerProfileBase(BaseModel):
    company_name: str = Field(..., min_length=2, max_length=255)
    contact_person: str = Field(..., min_length=2, max_length=255)
    phone: str = Field(..., min_length=10, max_length=20)
    province: str = Field(..., max_length=100)
    city: str = Field(..., max_length=100)
    suburb: Optional[str] = Field(None, max_length=100)
    address: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = Field(None, max_length=255)


# Request schemas
class EmployerProfileCreate(EmployerProfileBase):
    pass


class EmployerProfileUpdate(BaseModel):
    company_name: Optional[str] = Field(None, min_length=2, max_length=255)
    contact_person: Optional[str] = Field(None, min_length=2, max_length=255)
    phone: Optional[str] = Field(None, min_length=10, max_length=20)
    province: Optional[str] = Field(None, max_length=100)
    city: Optional[str] = Field(None, max_length=100)
    suburb: Optional[str] = Field(None, max_length=100)
    address: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = Field(None, max_length=255)


# Response schemas
class EmployerProfileResponse(EmployerProfileBase):
    id: int
    user_id: int
    is_verified: bool
    verification_date: Optional[datetime] = None
    subscription_tier: str
    free_posts_remaining: int
    subscription_expires_at: Optional[datetime] = None
    company_logo_url: Optional[str] = None
    
    class Config:
        from_attributes = True

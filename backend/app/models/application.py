from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Enum as SQLEnum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.base import Base
import enum


class ApplicationStatus(str, enum.Enum):
    """Application status enumeration"""
    PENDING = "pending"
    REVIEWED = "reviewed"
    SHORTLISTED = "shortlisted"
    REJECTED = "rejected"
    ACCEPTED = "accepted"
    WITHDRAWN = "withdrawn"


class Application(Base):
    """Job Application model"""
    __tablename__ = "applications"
    
    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False, index=True)
    seeker_id = Column(Integer, ForeignKey("job_seeker_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Application Details
    cover_letter = Column(Text)
    resume_url = Column(String(500))  # Can upload different resume per application
    
    # Status
    status = Column(SQLEnum(ApplicationStatus), default=ApplicationStatus.PENDING, index=True)
    
    # Dates
    applied_date = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_date = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Employer Notes (internal)
    employer_notes = Column(Text)
    
    # Relationships
    job = relationship("Job", back_populates="applications")
    seeker = relationship("JobSeekerProfile", back_populates="applications")
    
    def __repr__(self):
        return f"<Application job_id={self.job_id} seeker_id={self.seeker_id} status={self.status}>"

from sqlalchemy import Column, Integer, String, Text, Boolean, ForeignKey, DateTime, Enum as SQLEnum, Numeric
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.base import Base
import enum


class JobType(str, enum.Enum):
    """Job duration type"""
    PIECE = "piece"  # One-time/piece jobs (painting, gardening, etc.)
    SHORT_TERM = "short_term"  # Temporary (days to weeks)
    LONG_TERM = "long_term"  # Contract (months)
    PERMANENT = "permanent"  # Full-time permanent


class JobCategory(str, enum.Enum):
    """Job categories"""
    GENERAL_LABOUR = "general_labour"
    CLEANING = "cleaning"
    GARDENING = "gardening"
    PAINTING = "painting"
    CONSTRUCTION = "construction"
    PLUMBING = "plumbing"
    ELECTRICAL = "electrical"
    CARPENTRY = "carpentry"
    SECURITY = "security"
    HOSPITALITY = "hospitality"
    RETAIL = "retail"
    ADMIN = "admin"
    IT = "it"
    FINANCE = "finance"
    MARKETING = "marketing"
    SALES = "sales"
    EDUCATION = "education"
    HEALTHCARE = "healthcare"
    DRIVING = "driving"
    OTHER = "other"


class JobStatus(str, enum.Enum):
    """Job posting status"""
    OPEN = "open"
    CLOSED = "closed"
    PAUSED = "paused"
    EXPIRED = "expired"


class Job(Base):
    """Job posting model"""
    __tablename__ = "jobs"
    
    id = Column(Integer, primary_key=True, index=True)
    employer_id = Column(Integer, ForeignKey("employer_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Job Details
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    category = Column(SQLEnum(JobCategory), nullable=False, index=True)
    job_type = Column(SQLEnum(JobType), nullable=False, index=True)
    
    # Duration
    duration = Column(String(100))  # e.g., "2 days", "3 months", "Ongoing"
    start_date = Column(String(100))  # e.g., "Immediate", "15 Dec 2024"
    
    # Location (SA-specific)
    province = Column(String(100), nullable=False, index=True)
    city = Column(String(100), nullable=False, index=True)
    suburb = Column(String(100))
    exact_address = Column(Text)  # Optional, for on-site jobs
    is_remote = Column(Boolean, default=False)
    
    # Qualification Requirements
    qualification_required = Column(Boolean, default=False)
    qualification_details = Column(Text)
    
    # Compensation
    salary_min = Column(Numeric(10, 2))  # ZAR
    salary_max = Column(Numeric(10, 2))  # ZAR
    salary_period = Column(String(50))  # "per hour", "per day", "per month", "once-off"
    
    # Additional Requirements
    requirements = Column(Text)
    responsibilities = Column(Text)
    
    # Status & Visibility
    status = Column(SQLEnum(JobStatus), default=JobStatus.OPEN, index=True)
    is_featured = Column(Boolean, default=False, index=True)
    featured_until = Column(DateTime(timezone=True))
    
    # Dates
    posted_date = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    deadline = Column(DateTime(timezone=True))
    closed_date = Column(DateTime(timezone=True))
    
    # Metrics
    view_count = Column(Integer, default=0)
    application_count = Column(Integer, default=0)
    
    # Relationships
    employer = relationship("EmployerProfile", back_populates="jobs")
    applications = relationship("Application", back_populates="job", cascade="all, delete-orphan")
    saved_by = relationship("SavedJob", back_populates="job", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Job {self.title} ({self.job_type})>"

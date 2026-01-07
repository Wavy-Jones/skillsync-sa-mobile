from sqlalchemy import Column, Integer, String, Text, Boolean, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from app.db.base import Base
import enum


class ExperienceLevel(str, enum.Enum):
    """Experience level enumeration"""
    ENTRY = "entry"  # No experience or just starting
    INTERMEDIATE = "intermediate"  # Some experience (1-3 years)
    EXPERIENCED = "experienced"  # Significant experience (3+ years)


class JobSeekerProfile(Base):
    """Job Seeker Profile model"""
    __tablename__ = "job_seeker_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    
    # Personal Information
    full_name = Column(String(255), nullable=False)
    phone = Column(String(20), nullable=False)
    
    # Location (SA-specific)
    province = Column(String(100), nullable=False, index=True)
    city = Column(String(100), nullable=False, index=True)
    suburb = Column(String(100))
    
    # Profile Details
    bio = Column(Text)
    skills = Column(Text)  # Comma-separated or JSON later
    experience_level = Column(SQLEnum(ExperienceLevel), default=ExperienceLevel.ENTRY)
    
    # Qualification
    has_qualification = Column(Boolean, default=False)
    qualification_details = Column(Text)  # Description of qualifications, certificates
    
    # Documents
    resume_url = Column(String(500))  # Path to uploaded resume
    profile_picture_url = Column(String(500))
    
    # Preferences
    max_commute_distance = Column(Integer, default=25)  # km
    
    # Relationships
    user = relationship("User", back_populates="seeker_profile")
    applications = relationship("Application", back_populates="seeker", cascade="all, delete-orphan")
    saved_jobs = relationship("SavedJob", back_populates="seeker", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<JobSeekerProfile {self.full_name}>"

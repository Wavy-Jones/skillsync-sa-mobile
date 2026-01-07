from sqlalchemy import Column, Integer, String, Text, Boolean, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.base import Base


class EmployerProfile(Base):
    """Employer Profile model"""
    __tablename__ = "employer_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    
    # Company/Individual Information
    company_name = Column(String(255), nullable=False)
    contact_person = Column(String(255), nullable=False)
    phone = Column(String(20), nullable=False)
    
    # Location (SA-specific)
    province = Column(String(100), nullable=False, index=True)
    city = Column(String(100), nullable=False, index=True)
    suburb = Column(String(100))
    address = Column(Text)
    
    # Profile Details
    description = Column(Text)
    company_logo_url = Column(String(500))
    website = Column(String(255))
    
    # Verification & Trust
    is_verified = Column(Boolean, default=False)
    verification_date = Column(DateTime(timezone=True))
    
    # Subscription (for monetization - Phase 2)
    subscription_tier = Column(String(50), default="free")  # free, pro, business
    free_posts_remaining = Column(Integer, default=2)  # Reset monthly
    subscription_expires_at = Column(DateTime(timezone=True))
    
    # Relationships
    user = relationship("User", back_populates="employer_profile")
    jobs = relationship("Job", back_populates="employer", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<EmployerProfile {self.company_name}>"

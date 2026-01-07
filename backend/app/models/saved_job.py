from sqlalchemy import Column, Integer, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.base import Base


class SavedJob(Base):
    """Saved jobs model - for job seekers to bookmark jobs"""
    __tablename__ = "saved_jobs"
    
    id = Column(Integer, primary_key=True, index=True)
    seeker_id = Column(Integer, ForeignKey("job_seeker_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False, index=True)
    
    saved_date = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    seeker = relationship("JobSeekerProfile", back_populates="saved_jobs")
    job = relationship("Job", back_populates="saved_by")
    
    def __repr__(self):
        return f"<SavedJob seeker_id={self.seeker_id} job_id={self.job_id}>"

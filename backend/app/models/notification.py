from sqlalchemy import Column, Integer, String, Text, Boolean, ForeignKey, DateTime, Enum as SQLEnum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.base import Base
import enum


class NotificationType(str, enum.Enum):
    """Notification type enumeration"""
    APPLICATION_SUBMITTED = "application_submitted"
    APPLICATION_STATUS_UPDATE = "application_status_update"
    NEW_JOB_MATCH = "new_job_match"
    JOB_DEADLINE = "job_deadline"
    PROFILE_UPDATE = "profile_update"
    SYSTEM = "system"


class Notification(Base):
    """Notification model"""
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Notification Content
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    notification_type = Column(SQLEnum(NotificationType), nullable=False)
    
    # Status
    is_read = Column(Boolean, default=False, index=True)
    
    # Metadata
    related_id = Column(Integer)  # ID of related job, application, etc.
    related_type = Column(String(50))  # "job", "application", etc.
    
    # Dates
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    read_at = Column(DateTime(timezone=True))
    
    # Relationships
    user = relationship("User", back_populates="notifications")
    
    def __repr__(self):
        return f"<Notification user_id={self.user_id} type={self.notification_type}>"

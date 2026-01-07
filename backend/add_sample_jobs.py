"""Add sample jobs to the database for testing"""
from app.db.base import SessionLocal
from app.models.job import Job, JobType, JobCategory, JobStatus
from app.models.user import User
from app.models.employer import EmployerProfile
from app.core.security import get_password_hash
from datetime import datetime, timedelta

def create_sample_jobs():
    db = SessionLocal()

    try:
        # Get or create an employer user
        employer_user = db.query(User).filter(User.user_type == "employer").first()

        if not employer_user:
            print("Creating sample employer user...")
            employer_user = User(
                email="employer@test.com",
                password_hash=get_password_hash("password123"),
                user_type="employer",
                is_active=True,
                is_verified=True
            )
            db.add(employer_user)
            db.commit()
            db.refresh(employer_user)
            print("✅ Created employer user: employer@test.com / password123")

        # Check if employer profile exists
        employer_profile = db.query(EmployerProfile).filter(
            EmployerProfile.user_id == employer_user.id
        ).first()

        if not employer_profile:
            print("Creating employer profile...")
            employer_profile = EmployerProfile(
                user_id=employer_user.id,
                company_name="Test Company",
                contact_person="John Doe",
                phone="0123456789",
                province="Gauteng",
                city="Johannesburg",
                suburb="Sandton",
                description="A test company for demo jobs"
            )
            db.add(employer_profile)
            db.commit()
            db.refresh(employer_profile)
            print("✅ Created employer profile")

        # Sample jobs with correct fields
        sample_jobs = [
            {
                "title": "Retail Sales Assistant",
                "description": "Looking for friendly and energetic sales assistants to join our team. You'll help customers, manage stock, and maintain a clean store environment.",
                "category": JobCategory.RETAIL,
                "job_type": JobType.PERMANENT,
                "requirements": "Matric certificate, good communication skills, customer service experience preferred",
                "responsibilities": "Help customers, manage stock, maintain store cleanliness",
                "province": "Gauteng",
                "city": "Johannesburg",
                "suburb": "Sandton",
                "salary_min": 5000,
                "salary_max": 8000,
                "salary_period": "per month",
                "qualification_required": True,
                "qualification_details": "Matric certificate required",
                "is_remote": False,
                "duration": "Ongoing",
                "start_date": "Immediate",
                "status": JobStatus.OPEN,
                "employer_id": employer_profile.id
            },
            {
                "title": "General Warehouse Worker",
                "description": "Join our warehouse team! Responsibilities include loading/unloading trucks, organizing stock, and maintaining warehouse cleanliness.",
                "category": JobCategory.GENERAL_LABOUR,
                "job_type": JobType.PERMANENT,
                "requirements": "Physical fitness, reliable, able to lift heavy items, forklift license is a plus",
                "responsibilities": "Load/unload trucks, organize stock, maintain warehouse",
                "province": "Western Cape",
                "city": "Cape Town",
                "suburb": "Montague Gardens",
                "salary_min": 6000,
                "salary_max": 9000,
                "salary_period": "per month",
                "qualification_required": False,
                "is_remote": False,
                "duration": "Ongoing",
                "start_date": "Immediate",
                "status": JobStatus.OPEN,
                "employer_id": employer_profile.id
            },
            {
                "title": "Office Cleaner",
                "description": "We need reliable cleaners for office buildings. Morning and evening shifts available. Training provided.",
                "category": JobCategory.CLEANING,
                "job_type": JobType.LONG_TERM,
                "requirements": "Trustworthy, attention to detail, previous cleaning experience helpful",
                "responsibilities": "Clean offices, restrooms, meeting rooms",
                "province": "Gauteng",
                "city": "Pretoria",
                "suburb": "Centurion",
                "salary_min": 4500,
                "salary_max": 6500,
                "salary_period": "per month",
                "qualification_required": False,
                "is_remote": False,
                "duration": "6 months",
                "start_date": "Immediate",
                "status": JobStatus.OPEN,
                "employer_id": employer_profile.id
            },
            {
                "title": "Delivery Driver",
                "description": "Drivers needed for local deliveries. Must have own reliable vehicle. Flexible hours, great for earning extra income.",
                "category": JobCategory.DRIVING,
                "job_type": JobType.SHORT_TERM,
                "requirements": "Valid driver's license, own vehicle, smartphone for GPS, clean driving record",
                "responsibilities": "Deliver packages, maintain vehicle, track deliveries",
                "province": "KwaZulu-Natal",
                "city": "Durban",
                "suburb": "Umhlanga",
                "salary_min": 8000,
                "salary_max": 12000,
                "salary_period": "per month",
                "qualification_required": False,
                "is_remote": False,
                "duration": "3 months",
                "start_date": "Immediate",
                "status": JobStatus.OPEN,
                "employer_id": employer_profile.id
            },
            {
                "title": "Restaurant Waiter/Waitress",
                "description": "Experienced waiters needed for busy restaurant. Great tips, friendly atmosphere, flexible scheduling.",
                "category": JobCategory.HOSPITALITY,
                "job_type": JobType.PERMANENT,
                "requirements": "Previous waitering experience, excellent customer service, able to work weekends",
                "responsibilities": "Take orders, serve food, maintain cleanliness",
                "province": "Gauteng",
                "city": "Johannesburg",
                "suburb": "Melrose Arch",
                "salary_min": 5500,
                "salary_max": 7500,
                "salary_period": "per month",
                "qualification_required": False,
                "is_remote": False,
                "duration": "Ongoing",
                "start_date": "Immediate",
                "status": JobStatus.OPEN,
                "employer_id": employer_profile.id
            },
            {
                "title": "Security Guard",
                "description": "Security guards needed for residential and commercial properties. PSIRA registration required. Day and night shifts available.",
                "category": JobCategory.SECURITY,
                "job_type": JobType.PERMANENT,
                "requirements": "PSIRA registered, Grade C or higher, good health, no criminal record",
                "responsibilities": "Monitor premises, control access, report incidents",
                "province": "Gauteng",
                "city": "Johannesburg",
                "suburb": "Sandton",
                "salary_min": 6500,
                "salary_max": 9500,
                "salary_period": "per month",
                "qualification_required": True,
                "qualification_details": "PSIRA registration required",
                "is_remote": False,
                "duration": "Ongoing",
                "start_date": "Immediate",
                "status": JobStatus.OPEN,
                "employer_id": employer_profile.id
            }
        ]

        # Add jobs to database
        for job_data in sample_jobs:
            job = Job(**job_data)
            db.add(job)

        db.commit()
        print(f"✅ Successfully added {len(sample_jobs)} sample jobs!")

    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_sample_jobs()

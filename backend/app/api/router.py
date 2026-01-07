from fastapi import APIRouter
from app.api.endpoints import (
    auth,
    seeker_profile,
    employer_profile,
    jobs,
    applications,
    locations
)

api_router = APIRouter()

# Authentication routes
api_router.include_router(
    auth.router,
    prefix="/auth",
    tags=["Authentication"]
)

# Job seeker profile routes
api_router.include_router(
    seeker_profile.router,
    prefix="/seeker-profile",
    tags=["Job Seeker Profile"]
)

# Employer profile routes
api_router.include_router(
    employer_profile.router,
    prefix="/employer-profile",
    tags=["Employer Profile"]
)

# Job routes
api_router.include_router(
    jobs.router,
    prefix="/jobs",
    tags=["Jobs"]
)

# Application routes
api_router.include_router(
    applications.router,
    prefix="/applications",
    tags=["Applications"]
)

# Locations routes
api_router.include_router(
    locations.router,
    prefix="/locations",
    tags=["Locations"]
)

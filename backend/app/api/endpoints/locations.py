from fastapi import APIRouter, HTTPException, status
from typing import List, Dict
from app.utils.sa_locations import get_provinces, get_cities_by_province, SA_LOCATIONS

router = APIRouter()


@router.get("/provinces", response_model=List[str])
async def get_all_provinces():
    """
    Get list of all South African provinces.
    """
    return get_provinces()


@router.get("/cities/{province}", response_model=List[str])
async def get_cities(province: str):
    """
    Get list of cities/towns for a specific province.
    """
    cities = get_cities_by_province(province)
    
    if not cities:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Province '{province}' not found"
        )
    
    return cities


@router.get("/all", response_model=Dict[str, List[str]])
async def get_all_locations():
    """
    Get complete location data (all provinces with their cities).
    """
    return SA_LOCATIONS

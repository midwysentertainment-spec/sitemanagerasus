from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.dependencies import get_current_user
from app import models
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

class LevelInput(BaseModel):
    name: str

class BuildingInput(BaseModel):
    name: str
    levels: List[LevelInput]

class ProjectCreateInput(BaseModel):
    name: str
    address: Optional[str] = None
    buildings: List[BuildingInput]

@router.post("/project")
def create_project(
    payload: ProjectCreateInput,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    site = models.Site(
        name=payload.name,
        address=payload.address
    )
    db.add(site)
    db.flush()

    user_site = models.UserSite(
        user_id=current_user.id,
        site_id=site.id,
        role_on_site="Gestionnaire"
    )
    db.add(user_site)

    created_buildings = []

    for building_data in payload.buildings:
        building = models.Building(
            site_id=site.id,
            name=building_data.name
        )
        db.add(building)
        db.flush()

        created_levels = []

        for level_data in building_data.levels:
            level = models.Level(
                building_id=building.id,
                name=level_data.name
            )
            db.add(level)
            db.flush()

            created_levels.append({
                "id": str(level.id),
                "name": level.name
            })

        created_buildings.append({
            "id": str(building.id),
            "name": building.name,
            "levels": created_levels
        })

    db.commit()

    return {
        "id": str(site.id),
        "name": site.name,
        "address": site.address,
        "buildings": created_buildings
    }
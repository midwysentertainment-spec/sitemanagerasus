from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List
from uuid import UUID
from app.database import get_db
from app import models, schemas
from app.auth.dependencies import get_current_user, RequireRoles

router = APIRouter()

@router.get("", response_model=List[schemas.SiteResponse])
def list_sites(db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    return db.query(models.Site).all()

@router.post("", response_model=schemas.SiteResponse, status_code=status.HTTP_201_CREATED)
def create_site(data: schemas.SiteCreate, db: Session = Depends(get_db), user: models.User = Depends(RequireRoles(["Admin","Gestionnaire"]))):
    site = models.Site(name=data.name, address=data.address)
    db.add(site); db.commit(); db.refresh(site)
    return site

@router.get("/{site_id}/hierarchy")
def hierarchy(site_id: UUID, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    site = db.query(models.Site).options(joinedload(models.Site.buildings).joinedload(models.Building.levels).joinedload(models.Level.zones)).filter(models.Site.id == site_id).first()
    if not site: raise HTTPException(404, "Site non trouvé")
    return site

@router.post("/buildings", response_model=schemas.BuildingResponse)
def create_building(data: schemas.BuildingCreate, db: Session = Depends(get_db), user: models.User = Depends(RequireRoles(["Admin","Gestionnaire"]))):
    obj=models.Building(**data.model_dump()); db.add(obj); db.commit(); db.refresh(obj); return obj

@router.post("/levels", response_model=schemas.LevelResponse)
def create_level(data: schemas.LevelCreate, db: Session = Depends(get_db), user: models.User = Depends(RequireRoles(["Admin","Gestionnaire"]))):
    obj=models.Level(**data.model_dump()); db.add(obj); db.commit(); db.refresh(obj); return obj

@router.get("/levels/{level_id}", response_model=schemas.LevelResponse)
def get_level(level_id: UUID, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    level = db.query(models.Level).filter(models.Level.id == level_id).first()
    if not level: raise HTTPException(404, "Niveau introuvable")
    return level

@router.post("/zones", response_model=schemas.ZoneResponse)
def create_zone(data: schemas.ZoneCreate, db: Session = Depends(get_db), user: models.User = Depends(RequireRoles(["Admin","Gestionnaire"]))):
    obj=models.Zone(**data.model_dump()); db.add(obj); db.commit(); db.refresh(obj); return obj

@router.get("/me/list")
def list_my_sites(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    sites = (
        db.query(models.Site)
        .join(models.UserSite, models.UserSite.site_id == models.Site.id)
        .filter(models.UserSite.user_id == current_user.id)
        .all()
    )

    return sites
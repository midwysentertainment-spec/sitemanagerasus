import uuid
from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app import models, schemas
from app.auth.dependencies import get_current_user, RequireRoles
from app.utils.audit import log_action

router = APIRouter()
STATUS_TAGS={"À vérifier":"ÀVérifier","Conforme":"Conforme","HS":"HS","Alerte":"Alerte"}
TYPE_TAGS={"Équipement HSE":"HSE","Accès / Porte":"Accès","MonteCharge":"MonteCharge","Stockage":"Stockage","CVC":"CVC","Elec":"Elec"}

def default_tags(obj_type, status, custom):
    tags=set(custom or [])
    if obj_type in TYPE_TAGS: tags.add(TYPE_TAGS[obj_type])
    if status in STATUS_TAGS: tags.add(STATUS_TAGS[status])
    return list(tags)

@router.delete("/{object_id}")
def soft_delete_object(
    object_id: UUID,
    db: Session = Depends(get_db),
    user: models.User = Depends(RequireRoles(["Admin", "Gestionnaire"]))
):
    obj = db.query(models.SiteObject).filter(models.SiteObject.id == object_id).first()

    if not obj:
        raise HTTPException(404, "Objet introuvable")

    old_status = obj.status
    obj.status = "Supprimé"

    db.add(models.ObjectStatusHistory(
        object_id=obj.id,
        old_status=old_status,
        new_status="Supprimé",
        changed_by=user.id
    ))

    log_action(
        db,
        user.id,
        "SOFT_DELETE_OBJECT",
        "site_object",
        obj.id,
        old_value={
            "status": old_status,
            "name": obj.name,
            "x": obj.x,
            "y": obj.y
        },
        new_value={
            "status": "Supprimé",
            "deleted": True
        }
    )

    db.commit()

    return {"message": "Objet supprimé avec traçabilité", "id": str(obj.id)}

@router.get("", response_model=List[schemas.ObjectResponse])
def list_objects(level_id: UUID, status: Optional[str]=None, tags: Optional[str]=Query(None), db: Session=Depends(get_db), user: models.User=Depends(get_current_user)):
    q=db.query(models.SiteObject).filter(
    models.SiteObject.level_id == level_id,
    models.SiteObject.status != "Supprimé"
)
    if status: q=q.filter(models.SiteObject.status==status)
    if tags:
        tag_list=[t.strip() for t in tags.split(',') if t.strip()]
        if tag_list: q=q.filter(models.SiteObject.tags.overlap(tag_list))
    return q.all()

@router.post("", response_model=schemas.ObjectResponse, status_code=status.HTTP_201_CREATED)
def create_object(data: schemas.ObjectCreate, db: Session=Depends(get_db), user: models.User=Depends(RequireRoles(["Admin","Gestionnaire","Intervenant"]))):
    slug=uuid.uuid4().hex[:12]
    obj=models.SiteObject(**data.model_dump(exclude={"tags"}), status="À vérifier", qr_code_slug=slug, tags=default_tags(data.type,"À vérifier",data.tags))
    db.add(obj); db.flush()
    db.add(models.ObjectStatusHistory(object_id=obj.id, old_status=None, new_status=obj.status, changed_by=user.id))
    log_action(db, user.id, "CREATE_OBJECT", "site_object", obj.id, new_value={"name":obj.name})
    db.commit(); db.refresh(obj)
    return obj

@router.patch("/{object_id}", response_model=schemas.ObjectResponse)
def update_object(
    object_id: UUID,
    data: schemas.ObjectUpdate,
    db: Session = Depends(get_db),
    user: models.User = Depends(RequireRoles(["Admin", "Gestionnaire", "Intervenant"]))
):
    obj = db.query(models.SiteObject).filter(models.SiteObject.id == object_id).first()

    if not obj:
        raise HTTPException(404, "Objet introuvable")

    old_status = obj.status

    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(obj, field, value)

    if "status" in update_data and obj.status != old_status:
        db.add(models.ObjectStatusHistory(
            object_id=obj.id,
            old_status=old_status,
            new_status=obj.status,
            changed_by=user.id
        ))

        log_action(
            db,
            user.id,
            "UPDATE_OBJECT_STATUS",
            "site_object",
            obj.id,
            old_value={"status": old_status},
            new_value={"status": obj.status}
        )

    db.commit()
    db.refresh(obj)

    return obj
    
@router.get("/scan/{qr_code_slug}")
def scan(qr_code_slug: str, db: Session=Depends(get_db)):
    obj=db.query(models.SiteObject).options(joinedload(models.SiteObject.anomalies)).filter(models.SiteObject.qr_code_slug==qr_code_slug).first()
    if not obj: raise HTTPException(404, "Équipement introuvable")
    return obj

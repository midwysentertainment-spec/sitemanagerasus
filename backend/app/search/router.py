from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List
from uuid import UUID
from app.database import get_db
from app import models, schemas
from app.auth.dependencies import get_current_user

router=APIRouter()
@router.get('', response_model=List[schemas.SearchResult])
def search(q: str, site_id: UUID, db: Session=Depends(get_db), user: models.User=Depends(get_current_user)):
    if len(q)<2: return []
    term=f"%{q}%"; out=[]
    for obj,lvl in db.query(models.SiteObject, models.Level.name).join(models.Level).join(models.Building).filter(models.Building.site_id==site_id, models.SiteObject.name.ilike(term)).limit(5).all():
        out.append({"type":"site_object","title":obj.name,"subtitle":f"{lvl} · {obj.type}","target_url":f"/map/levels/{obj.level_id}?focus_object={obj.id}","level_id":str(obj.level_id),"x":obj.x,"y":obj.y,"status":obj.status})
    for ano,lvl in db.query(models.Anomaly, models.Level.name).join(models.Level).join(models.Building).filter(models.Building.site_id==site_id, or_(models.Anomaly.title.ilike(term), models.Anomaly.description.ilike(term))).limit(5).all():
        out.append({"type":"anomaly","title":ano.title,"subtitle":f"{lvl} · {ano.severity} · {ano.status}","target_url":f"/map/levels/{ano.level_id}?focus_anomaly={ano.id}","level_id":str(ano.level_id),"x":ano.x,"y":ano.y,"status":ano.status})
    return out

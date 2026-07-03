import os, shutil, uuid as pyuuid
from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import models
from app.auth.dependencies import get_current_user
from app.utils.audit import log_action

router=APIRouter()
UPLOAD_DIR="static/anomalies"; os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("", status_code=status.HTTP_201_CREATED)
def create_anomaly(title: str=Form(...), description: Optional[str]=Form(None), severity: str=Form(...), level_id: UUID=Form(...), object_id: Optional[UUID]=Form(None), x: Optional[float]=Form(None), y: Optional[float]=Form(None), photo: UploadFile|None=File(None), db: Session=Depends(get_db), user: models.User=Depends(get_current_user)):
    days=7 if severity=="Faible" else (3 if severity=="Moyenne" else 1)
    ano=models.Anomaly(title=title, description=description, severity=severity, status="Ouverte", level_id=level_id, object_id=object_id, x=x, y=y, created_by=user.id, due_at=datetime.utcnow()+timedelta(days=days), tags=[severity])
    db.add(ano); db.flush()
    if photo:
        ext=photo.filename.split('.')[-1]
        filename=f"anomaly_{ano.id}_{pyuuid.uuid4().hex}.{ext}"
        path=os.path.join(UPLOAD_DIR, filename)
        with open(path,'wb') as f: shutil.copyfileobj(photo.file,f)
        db.add(models.Attachment(entity_type="anomaly", entity_id=ano.id, file_url=f"/{path}", file_type=photo.content_type, uploaded_by=user.id))
    if object_id and severity=="Critique":
        obj=db.query(models.SiteObject).filter(models.SiteObject.id==object_id).first()
        if obj and obj.status != "HS":
            old=obj.status; obj.status="HS"
            tags=set(obj.tags or []); tags.discard("Conforme"); tags.discard("ÀVérifier"); tags.add("HS"); obj.tags=list(tags)
            db.add(models.ObjectStatusHistory(object_id=obj.id, old_status=old, new_status="HS", changed_by=user.id))
    log_action(db,user.id,"CREATE_ANOMALY","anomaly",ano.id,new_value={"title":title,"severity":severity})
    db.commit(); return {"message":"Anomalie enregistrée","anomaly_id":ano.id}

from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from app.database import get_db
from app import models, schemas
from app.auth.dependencies import get_current_user
from app.utils.audit import log_action

router=APIRouter()
@router.post('/templates')
def create_template(data: schemas.InspectionTemplateCreate, db: Session=Depends(get_db), user: models.User=Depends(get_current_user)):
    tpl=models.InspectionTemplate(**data.model_dump()); db.add(tpl); db.commit(); db.refresh(tpl); return tpl

@router.get('/templates')
def list_templates(object_type: str|None=None, db: Session=Depends(get_db), user: models.User=Depends(get_current_user)):
    q=db.query(models.InspectionTemplate).filter(models.InspectionTemplate.is_active==True)
    if object_type: q=q.filter(models.InspectionTemplate.object_type==object_type)
    return q.all()

@router.post('')
def create_inspection(data: schemas.InspectionCreate, db: Session=Depends(get_db), user: models.User=Depends(get_current_user)):
    obj=db.query(models.SiteObject).filter(models.SiteObject.id==data.object_id).first()
    tpl=db.query(models.InspectionTemplate).filter(models.InspectionTemplate.id==data.template_id).first()
    if not obj or not tpl: raise HTTPException(404, 'Objet ou template introuvable')
    required=[i for i in tpl.schema_json.get('items',[]) if i.get('required')]
    compliant=all(data.checklist_data.get(i.get('key')) is True for i in required) and bool(data.signature_url)
    status='COMPLIANT' if compliant else 'NON_COMPLIANT'
    ins=models.Inspection(object_id=obj.id, template_id=tpl.id, checklist_data=data.checklist_data, signature_url=data.signature_url, inspected_by=user.id, inspected_at=datetime.utcnow(), result_status=status)
    db.add(ins)
    old=obj.status
    if compliant:
        obj.status='Conforme'; obj.last_check_at=datetime.utcnow()
        tags=set(obj.tags or []); tags.discard('ÀVérifier'); tags.discard('HS'); tags.add('Conforme'); obj.tags=list(tags)
        db.add(models.ObjectStatusHistory(object_id=obj.id, old_status=old, new_status='Conforme', changed_by=user.id))
    log_action(db,user.id,'CREATE_INSPECTION','inspection',ins.id,new_value={'result_status':status})
    db.commit(); db.refresh(ins); return ins

from datetime import datetime, timedelta
from uuid import UUID
from fastapi import APIRouter, Depends
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.database import get_db
from app import models
from app.auth.dependencies import get_current_user

router=APIRouter()
@router.get('/alerts')
def alerts(site_id: UUID, db: Session=Depends(get_db), user: models.User=Depends(get_current_user)):
    anomalies=db.query(models.Anomaly).join(models.Level).join(models.Building).filter(models.Building.site_id==site_id, models.Anomaly.status!='Résolue', or_(models.Anomaly.severity=='Critique', models.Anomaly.due_at < datetime.utcnow())).all()
    hs=db.query(models.SiteObject).join(models.Level).join(models.Building).filter(models.Building.site_id==site_id, models.SiteObject.status=='HS').all()
    overdue=db.query(models.SiteObject).join(models.Level).join(models.Building).filter(models.Building.site_id==site_id, or_(models.SiteObject.last_check_at==None, models.SiteObject.last_check_at < datetime.utcnow()-timedelta(days=7))).count()
    return {"anomalies_urgentes_count":len(anomalies),"equipements_hs_count":len(hs),"objets_en_retard_de_controle_count":overdue}

from datetime import datetime, timedelta
from app.database import SessionLocal
from app import models
from app.notifications.services import create_notification_event

def check_critical_anomalies_overdue():
    db=SessionLocal()
    try:
        limit=datetime.utcnow()-timedelta(hours=24); today=datetime.utcnow().strftime('%Y-%m-%d')
        items=db.query(models.Anomaly).filter(models.Anomaly.severity=='Critique', models.Anomaly.status!='Résolue', models.Anomaly.created_at<=limit).all()
        for a in items:
            create_notification_event(db,'CRITICAL_ANOMALY_OVERDUE_24H','anomaly',a.id,{"title":f"🚨 Alerte 24h : {a.title}","description":a.description or ''},f"CRITICAL_ANOMALY_OVERDUE_24H_{a.id}_{today}")
    finally: db.close()

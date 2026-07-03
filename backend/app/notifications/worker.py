from sqlalchemy import text
from app.database import SessionLocal
from app import models
from app.notifications.channels.teams import send_teams_alert
from app.notifications.channels.email import send_email_alert

def process_pending_notifications():
    db=SessionLocal()
    try:
        event_ids=[]
        with db.begin():
            rows=db.execute(text("SELECT id FROM notification_events WHERE status='PENDING' LIMIT 50 FOR UPDATE SKIP LOCKED")).fetchall()
            event_ids=[r[0] for r in rows]
            if event_ids:
                db.execute(text("UPDATE notification_events SET status='PROCESSING' WHERE id = ANY(:ids)"), {"ids":event_ids})
        if not event_ids: return 0
        events=db.query(models.NotificationEvent).filter(models.NotificationEvent.id.in_(event_ids)).all()
        recipients=[u.email for u in db.query(models.User).join(models.Role).filter(models.Role.name.in_(['Admin','Gestionnaire'])).all()]
        for ev in events:
            ts,te=send_teams_alert(ev.payload); es,ee=send_email_alert(ev.payload,recipients)
            db.add(models.NotificationLog(event_id=ev.id,channel='TEAMS',recipient='TEAMS_WEBHOOK',status='SENT' if ts else 'ERROR',error_detail=None if ts else te))
            db.add(models.NotificationLog(event_id=ev.id,channel='EMAIL',recipient=','.join(recipients),status='SENT' if es else 'ERROR',error_detail=None if es else ee))
            ev.status='COMPLETED' if ts and es else ('PARTIAL' if ts or es else 'FAILED')
        db.commit(); return len(events)
    finally: db.close()

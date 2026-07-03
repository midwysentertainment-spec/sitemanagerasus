from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app import models

def create_notification_event(db: Session, event_type: str, entity_type: str, entity_id, payload: dict, dedupe_key: str) -> bool:
    ev=models.NotificationEvent(event_type=event_type, entity_type=entity_type, entity_id=entity_id, payload=payload, dedupe_key=dedupe_key)
    try:
        db.add(ev); db.commit(); return True
    except IntegrityError:
        db.rollback(); return False

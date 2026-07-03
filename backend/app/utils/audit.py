from sqlalchemy.orm import Session
from app import models

def log_action(db: Session, user_id, action: str, entity_type: str, entity_id, old_value=None, new_value=None):
    db.add(models.AuditLog(user_id=user_id, action=action, entity_type=entity_type, entity_id=entity_id, old_value=old_value, new_value=new_value))

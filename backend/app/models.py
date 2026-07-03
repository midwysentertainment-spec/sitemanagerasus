import uuid
from sqlalchemy import Column, String, Boolean, Integer, Float, ForeignKey, DateTime, Date, Time, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB, ARRAY
from app.database import Base

class Role(Base):
    __tablename__ = "roles"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(50), unique=True, nullable=False)

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    role_id = Column(UUID(as_uuid=True), ForeignKey("roles.id"))
    full_name = Column(String(150), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    password_hash = Column(Text, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=func.now())
    role = relationship("Role")

class Site(Base):
    __tablename__ = "sites"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(150), nullable=False)
    address = Column(Text)
    teams_webhook_url = Column(Text)
    created_at = Column(DateTime, default=func.now())
    buildings = relationship("Building", back_populates="site", cascade="all, delete")

class UserSite(Base):
    __tablename__ = "user_sites"

    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    site_id = Column(UUID(as_uuid=True), ForeignKey("sites.id", ondelete="CASCADE"), primary_key=True)
    role_on_site = Column(String(80), default="Gestionnaire")
    created_at = Column(DateTime, default=func.now())
    
class Building(Base):
    __tablename__ = "buildings"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    site_id = Column(UUID(as_uuid=True), ForeignKey("sites.id", ondelete="CASCADE"))
    name = Column(String(150), nullable=False)
    site = relationship("Site", back_populates="buildings")
    levels = relationship("Level", back_populates="building", cascade="all, delete")

class Level(Base):
    __tablename__ = "levels"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    building_id = Column(UUID(as_uuid=True), ForeignKey("buildings.id", ondelete="CASCADE"))
    name = Column(String(150), nullable=False)
    plan_url = Column(Text)
    plan_width = Column(Integer)
    plan_height = Column(Integer)
    building = relationship("Building", back_populates="levels")
    zones = relationship("Zone", back_populates="level", cascade="all, delete")

class Zone(Base):
    __tablename__ = "zones"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    level_id = Column(UUID(as_uuid=True), ForeignKey("levels.id", ondelete="CASCADE"))
    name = Column(String(150), nullable=False)
    polygon_json = Column(JSONB)
    status = Column(String(50), default="Conforme")
    created_at = Column(DateTime, default=func.now())
    level = relationship("Level", back_populates="zones")

class SiteObject(Base):
    __tablename__ = "site_objects"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    zone_id = Column(UUID(as_uuid=True), ForeignKey("zones.id"))
    level_id = Column(UUID(as_uuid=True), ForeignKey("levels.id", ondelete="CASCADE"))
    name = Column(String(150), nullable=False)
    type = Column(String(80), nullable=False)
    status = Column(String(50), default="À vérifier")
    x = Column(Float)
    y = Column(Float)
    responsible_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    last_check_at = Column(DateTime)
    comments = Column(Text)
    qr_code_slug = Column(String(120), unique=True, nullable=False)
    tags = Column(ARRAY(String), default=list)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    anomalies = relationship("Anomaly", back_populates="linked_object")

class Anomaly(Base):
    __tablename__ = "anomalies"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    object_id = Column(UUID(as_uuid=True), ForeignKey("site_objects.id", ondelete="SET NULL"))
    level_id = Column(UUID(as_uuid=True), ForeignKey("levels.id", ondelete="CASCADE"))
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    assigned_to = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    title = Column(String(150), nullable=False)
    description = Column(Text)
    severity = Column(String(50), nullable=False)
    status = Column(String(50), default="Ouverte")
    x = Column(Float)
    y = Column(Float)
    due_at = Column(DateTime)
    tags = Column(ARRAY(String), default=list)
    created_at = Column(DateTime, default=func.now())
    resolved_at = Column(DateTime)
    linked_object = relationship("SiteObject", back_populates="anomalies")

class Attachment(Base):
    __tablename__ = "attachments"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(UUID(as_uuid=True), nullable=False)
    file_url = Column(Text, nullable=False)
    file_type = Column(String(100))
    uploaded_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    created_at = Column(DateTime, default=func.now())

class ObjectStatusHistory(Base):
    __tablename__ = "object_status_history"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    object_id = Column(UUID(as_uuid=True), ForeignKey("site_objects.id", ondelete="CASCADE"))
    old_status = Column(String(50))
    new_status = Column(String(50), nullable=False)
    changed_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    created_at = Column(DateTime, default=func.now())

class Delivery(Base):
    __tablename__ = "deliveries"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    site_id = Column(UUID(as_uuid=True), ForeignKey("sites.id", ondelete="CASCADE"))
    title = Column(String(150), nullable=False)
    company = Column(String(150))
    delivery_date = Column(Date, nullable=False)
    delivery_time = Column(Time)
    unloading_zone = Column(String(150))
    status = Column(String(50), default="Prévue")
    comments = Column(Text)
    created_at = Column(DateTime, default=func.now())

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    entity_type = Column(String(80))
    entity_id = Column(UUID(as_uuid=True))
    action = Column(String(100))
    old_value = Column(JSONB)
    new_value = Column(JSONB)
    created_at = Column(DateTime, default=func.now())

class NotificationEvent(Base):
    __tablename__ = "notification_events"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    event_type = Column(String(100), nullable=False)
    entity_type = Column(String(80), nullable=False)
    entity_id = Column(UUID(as_uuid=True), nullable=False)
    payload = Column(JSONB, nullable=False)
    status = Column(String(50), default="PENDING")
    dedupe_key = Column(String(255), unique=True, nullable=False)
    created_at = Column(DateTime, default=func.now())

class NotificationLog(Base):
    __tablename__ = "notification_logs"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    event_id = Column(UUID(as_uuid=True), ForeignKey("notification_events.id", ondelete="CASCADE"))
    channel = Column(String(50), nullable=False)
    recipient = Column(String(255), nullable=False)
    status = Column(String(50), nullable=False)
    error_detail = Column(Text)
    sent_at = Column(DateTime, default=func.now())

class InspectionTemplate(Base):
    __tablename__ = "inspection_templates"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(150), nullable=False)
    object_type = Column(String(80), nullable=False)
    schema_json = Column(JSONB, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=func.now())

class Inspection(Base):
    __tablename__ = "inspections"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    object_id = Column(UUID(as_uuid=True), ForeignKey("site_objects.id", ondelete="CASCADE"))
    template_id = Column(UUID(as_uuid=True), ForeignKey("inspection_templates.id"))
    checklist_data = Column(JSONB, nullable=False)
    result_status = Column(String(50), default="PENDING")
    signature_url = Column(Text)
    inspected_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    inspected_at = Column(DateTime)
    created_at = Column(DateTime, default=func.now())

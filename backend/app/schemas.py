from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Any, List
from uuid import UUID
from datetime import datetime, date, time

class Token(BaseModel):
    access_token: str
    token_type: str

class UserResponse(BaseModel):
    id: UUID
    full_name: str
    email: EmailStr
    role_id: UUID
    is_active: bool
    class Config:
        from_attributes = True

class SiteCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    address: Optional[str] = None

class SiteResponse(BaseModel):
    id: UUID
    name: str
    address: Optional[str] = None
    created_at: datetime
    class Config:
        from_attributes = True

class BuildingCreate(BaseModel):
    site_id: UUID
    name: str
class BuildingResponse(BaseModel):
    id: UUID
    site_id: UUID
    name: str
    class Config:
        from_attributes = True

class LevelCreate(BaseModel):
    building_id: UUID
    name: str
class LevelResponse(BaseModel):
    id: UUID
    building_id: UUID
    name: str
    plan_url: Optional[str] = None
    plan_width: Optional[int] = None
    plan_height: Optional[int] = None
    class Config:
        from_attributes = True

class ZoneCreate(BaseModel):
    level_id: UUID
    name: str
    polygon_json: Optional[Any] = None
class ZoneResponse(BaseModel):
    id: UUID
    level_id: UUID
    name: str
    polygon_json: Optional[Any] = None
    status: str
    class Config:
        from_attributes = True

class ObjectCreate(BaseModel):
    level_id: UUID
    zone_id: Optional[UUID] = None
    name: str
    type: str
    x: Optional[float] = None
    y: Optional[float] = None
    responsible_id: Optional[UUID] = None
    comments: Optional[str] = None
    tags: List[str] = []

class ObjectResponse(BaseModel):
    id: UUID
    zone_id: Optional[UUID] = None
    level_id: UUID
    name: str
    type: str
    status: str
    x: Optional[float] = None
    y: Optional[float] = None
    responsible_id: Optional[UUID] = None
    last_check_at: Optional[datetime] = None
    comments: Optional[str] = None
    qr_code_slug: str
    tags: List[str] = []
    created_at: datetime
    class Config:
        from_attributes = True

class ObjectUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    status: Optional[str] = None
    x: Optional[float] = None
    y: Optional[float] = None
    comments: Optional[str] = None
    tags: Optional[List[str]] = None

class AnomalyResponse(BaseModel):
    id: UUID
    object_id: Optional[UUID] = None
    level_id: UUID
    title: str
    description: Optional[str] = None
    severity: str
    status: str
    x: Optional[float] = None
    y: Optional[float] = None
    due_at: Optional[datetime] = None
    tags: List[str] = []
    created_at: datetime
    class Config:
        from_attributes = True

class InspectionTemplateCreate(BaseModel):
    name: str
    object_type: str
    schema_json: Any

class InspectionCreate(BaseModel):
    object_id: UUID
    template_id: UUID
    checklist_data: Any
    signature_url: Optional[str] = None

class SearchResult(BaseModel):
    type: str
    title: str
    subtitle: str
    target_url: str
    level_id: Optional[str] = None
    x: Optional[float] = None
    y: Optional[float] = None
    status: Optional[str] = None

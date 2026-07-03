import os
import shutil
import uuid
from uuid import UUID

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from PIL import Image

from app.database import get_db
from app.auth.dependencies import get_current_user
from app import models

router = APIRouter()

UPLOAD_DIR = "static/plans"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/levels/{level_id}/upload")
def upload_plan(
    level_id: UUID,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    level = db.query(models.Level).filter(models.Level.id == level_id).first()

    if not level:
        raise HTTPException(status_code=404, detail="Niveau introuvable")

    if file.content_type not in ["image/png", "image/jpeg", "image/jpg"]:
        raise HTTPException(
            status_code=400,
            detail="Format accepté pour l’instant : PNG ou JPG"
        )

    ext = file.filename.split(".")[-1].lower()
    filename = f"plan_{level_id}_{uuid.uuid4().hex}.{ext}"
    path = os.path.join(UPLOAD_DIR, filename)

    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    with Image.open(path) as img:
        width, height = img.size

    level.plan_url = f"/{path}"
    level.plan_width = width
    level.plan_height = height

    db.commit()
    db.refresh(level)

    return {
        "message": "Plan importé",
        "level_id": str(level.id),
        "plan_url": level.plan_url,
        "plan_width": width,
        "plan_height": height,
    }
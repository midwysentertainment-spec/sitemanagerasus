from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.dependencies import get_current_user
from app import models
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

router = APIRouter()

class InspectionTaskCreate(BaseModel):
    title: str
    category: str
    location: Optional[str] = None
    checklist: List[str]

@router.get("/inspection-tasks")
def list_mobile_inspection_tasks(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return [
        {
            "id": "extincteurs",
            "title": "Contrôle extincteurs chariots",
            "category": "Sécurité incendie",
            "location": "Chantier",
            "status": "À faire",
            "checklist": [
                "2 extincteurs présents par chariot",
                "Extincteurs bien positionnés",
                "Tampon / plomb de sécurité vérifié",
                "Accessibilité dégagée",
                "Photo prise si anomalie",
            ],
        },
        {
            "id": "plans-evacuation",
            "title": "Plans d’évacuation et implantation équipements",
            "category": "Affichage sécurité",
            "location": "Zones chantier",
            "status": "À faire",
            "checklist": [
                "Plan d’évacuation affiché",
                "Plan conforme et lisible",
                "Hydrocarbures repérés",
                "Kit de secours repéré",
                "DAE repéré",
                "Position extincteurs repérée",
            ],
        },
        {
            "id": "armoires-securite",
            "title": "Contrôle armoires de sécurité",
            "category": "Secours / antipollution",
            "location": "Armoires chantier",
            "status": "À faire",
            "checklist": [
                "Kit antipollution présent",
                "Trousse de secours présente",
                "Plomb de sécurité présent",
                "Armoire accessible",
                "Photo prise si anomalie",
            ],
        },
        {
            "id": "pic-secours",
            "title": "Revue PIC de secours",
            "category": "Organisation secours",
            "location": "Plan chantier",
            "status": "À faire",
            "checklist": [
                "Position extincteurs vérifiée",
                "Position armoires de secours vérifiée",
                "Position DAE vérifiée",
                "Écarts relevés",
            ],
        },
        {
            "id": "liftiers",
            "title": "Signature fiches de poste liftiers",
            "category": "Personnel",
            "location": "Monte-charge / liftier",
            "status": "À faire",
            "checklist": [
                "Personnes contrôlées",
                "Fiche de poste présentée",
                "Signature récupérée",
                "Écart signalé si refus ou absence",
            ],
        },
        {
            "id": "rince-oeil",
            "title": "Commande rinces œil",
            "category": "Approvisionnement",
            "location": "Base vie / secours",
            "status": "À faire",
            "checklist": [
                "Besoin confirmé",
                "Quantité estimée",
                "Commande à lancer",
            ],
        },
    ]

@router.post("/inspection-results")
def save_mobile_inspection_result(
    payload: dict,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    log = models.AuditLog(
        user_id=current_user.id,
        entity_type="mobile_inspection",
        entity_id=None,
        action="SAVE_MOBILE_INSPECTION",
        old_value=None,
        new_value={
            **payload,
            "validated_by": current_user.email,
            "validated_at": datetime.utcnow().isoformat(),
        },
    )
    db.add(log)
    db.commit()

    return {
        "message": "Inspection enregistrée",
        "validated_by": current_user.email,
        "validated_at": datetime.utcnow().isoformat(),
    }
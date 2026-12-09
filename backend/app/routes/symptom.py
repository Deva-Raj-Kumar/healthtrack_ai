"""Symptom catalog API endpoints."""

from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.symptom import SymptomListResponse
from app.services.prediction_service import PredictionService

router = APIRouter(prefix="/symptoms", tags=["Symptoms"])


def get_prediction_service() -> PredictionService:
    """Dependency provider for PredictionService."""
    return PredictionService()


@router.get("", response_model=SymptomListResponse)
def get_symptoms(
    search: Optional[str] = Query(default=None, description="Filter symptoms by name or description"),
    db: Session = Depends(get_db),
    service: PredictionService = Depends(get_prediction_service),
) -> SymptomListResponse:
    """Return active symptoms supported by the ML symptom checker."""
    symptoms = service.list_symptoms(db=db, search=search)
    return SymptomListResponse(total=len(symptoms), symptoms=symptoms)

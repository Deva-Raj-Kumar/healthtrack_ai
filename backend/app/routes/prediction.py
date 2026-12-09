"""Prediction analysis and history API endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.prediction import (
    PredictionHistoryResponse,
    PredictionRequest,
    PredictionResponse,
)
from app.services.prediction_service import PredictionService

router = APIRouter(prefix="/predictions", tags=["Predictions"])


def get_prediction_service() -> PredictionService:
    """Dependency provider for PredictionService."""
    return PredictionService()


@router.post(
    "",
    response_model=PredictionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_prediction(
    payload: PredictionRequest,
    db: Session = Depends(get_db),
    service: PredictionService = Depends(get_prediction_service),
) -> PredictionResponse:
    """Analyze selected symptoms and optionally persist the prediction to MySQL."""
    return service.create_prediction(
        db=db,
        symptoms=payload.symptoms,
        user_id=payload.user_id,
        save=payload.save,
    )


@router.get("", response_model=PredictionHistoryResponse)
def list_predictions(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    service: PredictionService = Depends(get_prediction_service),
) -> PredictionHistoryResponse:
    """Retrieve saved prediction history ordered newest first."""
    total, items = service.list_predictions(db=db, limit=limit, offset=offset)
    return PredictionHistoryResponse(
        total=total,
        limit=limit,
        offset=offset,
        items=items,
    )


@router.get("/{prediction_id}", response_model=PredictionResponse)
def get_prediction(
    prediction_id: int,
    db: Session = Depends(get_db),
    service: PredictionService = Depends(get_prediction_service),
) -> PredictionResponse:
    """Retrieve a single saved prediction record by ID."""
    record = service.get_prediction_by_id(db=db, prediction_id=prediction_id)
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Prediction with id {prediction_id} was not found.",
        )
    return record

"""Pydantic schemas for prediction requests, responses, and history."""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

EDUCATIONAL_DISCLAIMER = (
    "Educational prototype only: confidence scores represent relative Logistic Regression "
    "model outputs on a synthetic dataset, not clinically validated probabilities or medical advice."
)


class PredictedCondition(BaseModel):
    """Single predicted condition with non-clinical confidence score."""

    condition: str
    confidence_score: float = Field(..., ge=0.0, le=1.0)
    confidence_percentage: float = Field(..., ge=0.0, le=100.0)
    rank: int = Field(..., ge=1)


class PredictionRequest(BaseModel):
    """Request payload for running a symptom check."""

    symptoms: List[str] = Field(
        default_factory=list,
        description="List of symptom identifiers selected by the user.",
    )
    user_id: Optional[int] = Field(
        default=None,
        description="Optional user ID to associate with the saved prediction.",
    )
    save: bool = Field(
        default=True,
        description="Whether to persist the prediction to the MySQL database.",
    )

    @field_validator("symptoms")
    @classmethod
    def validate_non_empty_symptoms(cls, value: List[str]) -> List[str]:
        """Require at least one non-empty symptom string."""
        cleaned = [item.strip() for item in value if isinstance(item, str) and item.strip()]
        if not cleaned:
            raise ValueError("Please enter at least one symptom")
        return cleaned


class PredictionResponse(BaseModel):
    """Response returned after analyzing symptoms or fetching a saved record."""

    id: Optional[int] = None
    user_id: Optional[int] = None
    saved: bool = True
    symptoms: List[str]
    predicted_conditions: List[PredictedCondition]
    model_name: str
    model_version: str
    disclaimer: str = EDUCATIONAL_DISCLAIMER
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PredictionHistoryResponse(BaseModel):
    """Paginated list of saved prediction records."""

    total: int
    limit: int
    offset: int
    items: List[PredictionResponse]


class HealthResponse(BaseModel):
    """Service health check payload."""

    status: str
    app_name: str
    app_version: str
    database_connected: bool
    model_loaded: bool
    model_name: str
    model_version: str
    timestamp: datetime

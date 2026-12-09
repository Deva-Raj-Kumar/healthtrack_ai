"""Pydantic schemas for symptom endpoints."""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict


class SymptomItem(BaseModel):
    """Single symptom returned to clients."""

    id: int
    name: str
    display_name: str
    description: Optional[str] = None
    is_active: bool
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class SymptomListResponse(BaseModel):
    """Response wrapper for symptom catalog queries."""

    total: int
    symptoms: List[SymptomItem]

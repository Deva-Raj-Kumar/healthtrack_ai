"""Service layer coordinating ML inference and database persistence."""

from datetime import datetime, timezone
from typing import List, Optional, Sequence, Tuple

from sqlalchemy import desc, func, select # type: ignore
from sqlalchemy.orm import Session # type: ignore

from app.ml.predict import SymptomPredictor
from app.models.prediction import Prediction
from app.models.symptom import Symptom
from app.models.user import User
from app.schemas.prediction import (
    EDUCATIONAL_DISCLAIMER,
    PredictedCondition,
    PredictionResponse,
)
from app.schemas.symptom import SymptomItem


def format_symptom_display_name(name: str) -> str:
    """Convert snake_case symptom key into human-readable title case."""
    return name.replace("_", " ").title()


class PredictionService:
    """Handles symptom lookup, ML prediction execution, and history persistence."""

    def __init__(self, predictor: SymptomPredictor | None = None) -> None:
        self._predictor = predictor

    @property
    def predictor(self) -> SymptomPredictor:
        """Lazily initialize and return the SymptomPredictor."""
        if self._predictor is None:
            self._predictor = SymptomPredictor()
        return self._predictor

    def list_symptoms(self, db: Session, search: Optional[str] = None) -> List[SymptomItem]:
        """Return active symptoms from the database, optionally filtered by search term."""
        stmt = select(Symptom).where(Symptom.is_active.is_(True)).order_by(Symptom.name.asc())
        if search and search.strip():
            pattern = f"%{search.strip().lower().replace(' ', '_')}%"
            text_pattern = f"%{search.strip().lower()}%"
            stmt = stmt.where(
                (func.lower(Symptom.name).like(pattern))
                | (func.lower(func.coalesce(Symptom.description, "")).like(text_pattern))
            )

        rows = db.execute(stmt).scalars().all()
        return [
            SymptomItem(
                id=row.id,
                name=row.name,
                display_name=format_symptom_display_name(row.name),
                description=row.description,
                is_active=row.is_active,
                created_at=row.created_at,
            )
            for row in rows
        ]

    def create_prediction(
        self,
        db: Session,
        symptoms: Sequence[str],
        user_id: Optional[int] = None,
        save: bool = True,
    ) -> PredictionResponse:
        """Run ML prediction on symptoms and optionally persist to MySQL."""
        prediction_result = self.predictor.predict_top_conditions(symptoms, top_k=3)
        normalized_symptoms: List[str] = prediction_result["normalized_symptoms"]
        conditions = [
            PredictedCondition(**item)
            for item in prediction_result["predicted_conditions"]
        ]
        model_name: str = prediction_result["model_name"]
        model_version: str = prediction_result["model_version"]
        now = datetime.now(timezone.utc)

        if not save:
            return PredictionResponse(
                id=None,
                user_id=user_id,
                saved=False,
                symptoms=normalized_symptoms,
                predicted_conditions=conditions,
                model_name=model_name,
                model_version=model_version,
                disclaimer=EDUCATIONAL_DISCLAIMER,
                created_at=now,
            )

        resolved_user_id: Optional[int] = None
        if user_id is not None:
            user = db.get(User, user_id)
            if user is not None:
                resolved_user_id = user.id

        record = Prediction(
            user_id=resolved_user_id,
            symptoms=normalized_symptoms,
            predicted_conditions=[item.model_dump() for item in conditions],
            model_name=model_name,
            model_version=model_version,
            created_at=now,
        )
        db.add(record)
        db.commit()
        db.refresh(record)

        return self._to_response(record)

    def list_predictions(
        self,
        db: Session,
        limit: int = 20,
        offset: int = 0,
    ) -> Tuple[int, List[PredictionResponse]]:
        """Fetch paginated prediction history ordered newest first."""
        total = int(db.execute(select(func.count(Prediction.id))).scalar_one())
        stmt = (
            select(Prediction)
            .order_by(desc(Prediction.created_at), desc(Prediction.id))
            .offset(offset)
            .limit(limit)
        )
        rows = db.execute(stmt).scalars().all()
        return total, [self._to_response(row) for row in rows]

    def get_prediction_by_id(
        self,
        db: Session,
        prediction_id: int,
    ) -> Optional[PredictionResponse]:
        """Fetch a single prediction record by primary key."""
        record = db.get(Prediction, prediction_id)
        if record is None:
            return None
        return self._to_response(record)

    @staticmethod
    def _to_response(record: Prediction) -> PredictionResponse:
        """Convert an ORM Prediction instance to a Pydantic PredictionResponse."""
        conditions = [
            PredictedCondition(**item) for item in (record.predicted_conditions or [])
        ]
        created_at = record.created_at
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)

        return PredictionResponse(
            id=record.id,
            user_id=record.user_id,
            saved=True,
            symptoms=list(record.symptoms or []),
            predicted_conditions=conditions,
            model_name=record.model_name,
            model_version=record.model_version,
            disclaimer=EDUCATIONAL_DISCLAIMER,
            created_at=created_at,
        )

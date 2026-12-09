"""Model loading and top-K condition prediction utilities."""

from functools import lru_cache
from pathlib import Path
from typing import Any, Dict, List, Sequence

import joblib
import numpy as np
import pandas as pd

from app.core.config import get_settings


class ModelLoadError(RuntimeError):
    """Raised when the serialized ML model cannot be loaded or validated."""


class InvalidSymptomError(ValueError):
    """Raised when supplied symptoms are empty or unrecognized."""


class PredictionError(RuntimeError):
    """Raised when inference fails unexpectedly."""


def normalize_symptom_name(raw_name: str) -> str:
    """Normalize user/API symptom strings into canonical snake_case feature names."""
    return raw_name.strip().lower().replace("-", "_").replace(" ", "_")


@lru_cache(maxsize=2)
def load_model_artifact(model_path_str: str) -> Dict[str, Any]:
    """Load and validate the Joblib-serialized model artifact from disk."""
    path = Path(model_path_str)
    if not path.exists():
        raise ModelLoadError(f"Trained model artifact not found at: {path}")

    try:
        artifact = joblib.load(path)
    except Exception as exc:
        raise ModelLoadError(f"Failed to deserialize model artifact: {exc}") from exc

    required_keys = {"model", "feature_names", "classes", "model_name", "model_version"}
    if not isinstance(artifact, dict) or not required_keys.issubset(artifact.keys()):
        raise ModelLoadError("Loaded model artifact is missing required metadata keys.")

    return artifact


def clear_model_cache() -> None:
    """Clear cached model artifact (useful in tests)."""
    load_model_artifact.cache_clear()


class SymptomPredictor:
    """Wrapper around the trained Scikit-learn Logistic Regression artifact."""

    def __init__(self, model_path: Path | None = None) -> None:
        settings = get_settings()
        resolved = model_path or settings.resolved_model_path
        self.model_path = resolved
        self.artifact = load_model_artifact(str(resolved))
        self.model = self.artifact["model"]
        self.feature_names: List[str] = list(self.artifact["feature_names"])
        self.classes: List[str] = list(self.artifact["classes"])
        self.model_name: str = str(self.artifact["model_name"])
        self.model_version: str = str(self.artifact["model_version"])

    def validate_and_vectorize(self, symptoms: Sequence[str]) -> tuple[List[str], pd.DataFrame]:
        """Validate symptom inputs and build a 1-row binary feature DataFrame."""
        if not symptoms:
            raise InvalidSymptomError("Please enter at least one symptom")

        cleaned: List[str] = []
        seen = set()
        for item in symptoms:
            if not isinstance(item, str) or not item.strip():
                raise InvalidSymptomError("Symptom values must be non-empty strings.")
            norm = normalize_symptom_name(item)
            if norm not in seen:
                seen.add(norm)
                cleaned.append(norm)

        if not cleaned:
            raise InvalidSymptomError("Please enter at least one symptom")

        known_set = set(self.feature_names)
        unknown = [s for s in cleaned if s not in known_set]
        if unknown:
            raise InvalidSymptomError(
                f"Unrecognized symptom(s): {', '.join(unknown)}"
            )

        vector = np.zeros((1, len(self.feature_names)), dtype=int)
        index_map = {name: idx for idx, name in enumerate(self.feature_names)}
        for symptom in cleaned:
            vector[0, index_map[symptom]] = 1

        feature_frame = pd.DataFrame(vector, columns=self.feature_names)
        return cleaned, feature_frame

    def predict_top_conditions(
        self,
        symptoms: Sequence[str],
        top_k: int = 3,
    ) -> Dict[str, Any]:
        """Return top-K predicted conditions with non-clinical confidence scores."""
        cleaned_symptoms, feature_frame = self.validate_and_vectorize(symptoms)

        try:
            probabilities = self.model.predict_proba(feature_frame)[0]
        except Exception as exc:
            raise PredictionError(f"Model inference failed: {exc}") from exc

        if len(probabilities) == 0:
            raise PredictionError("Unable to predict conditions at this time")

        ranked_indices = np.argsort(probabilities)[::-1][:top_k]
        predictions = []
        for rank, idx in enumerate(ranked_indices, start=1):
            score = float(probabilities[idx])
            predictions.append(
                {
                    "condition": str(self.classes[idx]),
                    "confidence_score": round(score, 4),
                    "confidence_percentage": round(score * 100, 2),
                    "rank": rank,
                }
            )

        if not predictions:
            raise PredictionError("Unable to predict conditions at this time")

        return {
            "normalized_symptoms": cleaned_symptoms,
            "predicted_conditions": predictions,
            "model_name": self.model_name,
            "model_version": self.model_version,
        }

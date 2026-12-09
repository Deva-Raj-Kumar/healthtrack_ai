"""Unit tests for dataset integrity, binary vectorization, and ML inference."""

from pathlib import Path

import pandas as pd
import pytest

from app.ml.generate_dataset import generate_synthetic_dataset
from app.ml.predict import (
    InvalidSymptomError,
    ModelLoadError,
    SymptomPredictor,
    clear_model_cache,
)
from app.ml.symptom_catalog import SYMPTOM_NAMES


def test_dataset_uses_binary_features() -> None:
    df = generate_synthetic_dataset(output_path=None)

    assert len(df) >= 1000
    assert "condition" in df.columns
    for symptom in SYMPTOM_NAMES:
        assert symptom in df.columns
        assert set(df[symptom].unique()).issubset({0, 1})


def test_predictor_returns_top_three_conditions(trained_model_path: Path) -> None:
    clear_model_cache()
    predictor = SymptomPredictor(model_path=trained_model_path)

    result = predictor.predict_top_conditions(["fever", "body_aches", "chills"], top_k=3)
    conditions = result["predicted_conditions"]

    assert len(conditions) == 3
    assert conditions[0]["rank"] == 1
    assert conditions[1]["rank"] == 2
    assert conditions[2]["rank"] == 3
    assert conditions[0]["confidence_score"] >= conditions[1]["confidence_score"]
    assert conditions[1]["confidence_score"] >= conditions[2]["confidence_score"]
    assert result["normalized_symptoms"] == ["fever", "body_aches", "chills"]


def test_predictor_normalizes_and_deduplicates_symptoms(trained_model_path: Path) -> None:
    clear_model_cache()
    predictor = SymptomPredictor(model_path=trained_model_path)

    cleaned, vector = predictor.validate_and_vectorize(
        ["Fever", "sore-throat", "Sore Throat", "fever"]
    )
    assert cleaned == ["fever", "sore_throat"]
    assert int(vector["fever"].iloc[0]) == 1
    assert int(vector["sore_throat"].iloc[0]) == 1
    assert int(vector.sum(axis=1).iloc[0]) == 2


def test_predictor_rejects_empty_symptoms(trained_model_path: Path) -> None:
    clear_model_cache()
    predictor = SymptomPredictor(model_path=trained_model_path)

    with pytest.raises(InvalidSymptomError, match="Please enter at least one symptom"):
        predictor.predict_top_conditions([])


def test_predictor_rejects_unknown_symptom(trained_model_path: Path) -> None:
    clear_model_cache()
    predictor = SymptomPredictor(model_path=trained_model_path)

    with pytest.raises(InvalidSymptomError, match="Unrecognized symptom"):
        predictor.predict_top_conditions(["unknown_xyz_symptom"])


def test_predictor_raises_on_missing_model_file(tmp_path: Path) -> None:
    clear_model_cache()
    missing_path = tmp_path / "does_not_exist.pkl"

    with pytest.raises(ModelLoadError):
        SymptomPredictor(model_path=missing_path)

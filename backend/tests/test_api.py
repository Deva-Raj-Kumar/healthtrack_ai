"""Integration tests for FastAPI endpoints and error handling."""

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.ml.predict import clear_model_cache


def test_health_endpoint(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr("app.main.check_database_connection", lambda: True)
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "healthy"
    assert payload["model_loaded"] is True
    assert payload["database_connected"] is True


def test_list_and_search_symptoms(client: TestClient) -> None:
    all_resp = client.get("/api/v1/symptoms")
    assert all_resp.status_code == 200
    data = all_resp.json()
    assert data["total"] == 28
    assert len(data["symptoms"]) == 28

    search_resp = client.get("/api/v1/symptoms", params={"search": "fever"})
    assert search_resp.status_code == 200
    filtered = search_resp.json()
    assert filtered["total"] >= 1
    assert any(item["name"] == "fever" for item in filtered["symptoms"])


def test_create_prediction_persists_and_retrieves_history(client: TestClient) -> None:
    create_resp = client.post(
        "/api/v1/predictions",
        json={"symptoms": ["runny_nose", "sneezing", "sore_throat"], "save": True},
    )
    assert create_resp.status_code == 201
    created = create_resp.json()

    assert created["id"] is not None
    assert created["saved"] is True
    assert len(created["predicted_conditions"]) == 3
    assert created["symptoms"] == ["runny_nose", "sneezing", "sore_throat"]
    assert "not clinically validated" in created["disclaimer"].lower()

    prediction_id = created["id"]

    # Retrieve single record
    get_resp = client.get(f"/api/v1/predictions/{prediction_id}")
    assert get_resp.status_code == 200
    fetched = get_resp.json()
    assert fetched["id"] == prediction_id
    assert fetched["predicted_conditions"] == created["predicted_conditions"]

    # Retrieve history list
    list_resp = client.get("/api/v1/predictions")
    assert list_resp.status_code == 200
    history = list_resp.json()
    assert history["total"] == 1
    assert history["items"][0]["id"] == prediction_id


def test_create_prediction_without_saving(client: TestClient) -> None:
    resp = client.post(
        "/api/v1/predictions",
        json={"symptoms": ["heartburn", "bloating"], "save": False},
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["id"] is None
    assert data["saved"] is False
    assert len(data["predicted_conditions"]) == 3

    history = client.get("/api/v1/predictions").json()
    assert history["total"] == 0


def test_empty_symptoms_returns_exact_validation_message(client: TestClient) -> None:
    resp = client.post("/api/v1/predictions", json={"symptoms": []})
    assert resp.status_code == 422
    assert resp.json()["detail"] == "Please enter at least one symptom"


def test_invalid_symptom_returns_422(client: TestClient) -> None:
    resp = client.post("/api/v1/predictions", json={"symptoms": ["nonexistent_symptom"]})
    assert resp.status_code == 422
    assert "Unrecognized symptom" in resp.json()["detail"]


def test_nonexistent_prediction_id_returns_404(client: TestClient) -> None:
    resp = client.get("/api/v1/predictions/99999")
    assert resp.status_code == 404


def test_missing_model_returns_exact_fallback_message(
    client: TestClient,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from app.core.config import get_settings

    clear_model_cache()
    monkeypatch.setenv("MODEL_PATH", str(tmp_path / "missing_model.pkl"))
    get_settings.cache_clear()

    resp = client.post("/api/v1/predictions", json={"symptoms": ["fever"]})
    assert resp.status_code == 503
    assert resp.json()["detail"] == "Unable to predict conditions at this time"

    get_settings.cache_clear()
    clear_model_cache()

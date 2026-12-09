"""Pytest fixtures providing an isolated test database and FastAPI TestClient."""

from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.database import Base, get_db, run_seed
from app.main import create_app
from app.ml.predict import clear_model_cache
from app.ml.train_model import train_and_save_model


@pytest.fixture(scope="session")
def trained_model_path(tmp_path_factory: pytest.TempPathFactory) -> Path:
    """Ensure a trained model artifact exists for the test session."""
    app_model = Path(__file__).resolve().parents[1] / "app" / "ml" / "model.pkl"
    if app_model.exists():
        return app_model
    tmp_dir = tmp_path_factory.mktemp("ml_artifacts")
    model_path = tmp_dir / "model.pkl"
    metrics_path = tmp_dir / "metrics.json"
    dataset_path = tmp_dir / "symptoms.csv"
    train_and_save_model(
        dataset_path=dataset_path,
        model_output_path=model_path,
        metrics_output_path=metrics_path,
    )
    return model_path


@pytest.fixture()
def db_session(tmp_path: Path) -> Generator[Session, None, None]:
    """Create a fresh SQLite database for each test function."""
    db_file = tmp_path / "test_healthtrack.db"
    engine = create_engine(
        f"sqlite:///{db_file}",
        connect_args={"check_same_thread": False},
    )
    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine,
        class_=Session,
    )
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    run_seed(session)
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


@pytest.fixture()
def client(
    db_session: Session,
    trained_model_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> Generator[TestClient, None, None]:
    """Provide a FastAPI TestClient wired to the isolated test DB."""
    clear_model_cache()
    monkeypatch.setenv("MODEL_PATH", str(trained_model_path))

    # Refresh cached settings so MODEL_PATH override applies if needed
    from app.core.config import get_settings

    get_settings.cache_clear()
    app = create_app()

    def override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app, raise_server_exceptions=False) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    get_settings.cache_clear()
    clear_model_cache()

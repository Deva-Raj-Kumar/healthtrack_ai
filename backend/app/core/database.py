"""SQLAlchemy database engine, session factory, and declarative base."""

from collections.abc import Generator
import hashlib
from typing import Any, Dict

from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import get_settings
from app.ml.symptom_catalog import SYMPTOM_CATALOG


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""


def _build_engine_kwargs(database_url: str) -> Dict[str, Any]:
    """Configure SQLAlchemy engine options based on the database dialect."""
    if database_url.startswith("sqlite"):
        return {
            "connect_args": {"check_same_thread": False},
            "pool_pre_ping": True,
        }
    return {
        "pool_pre_ping": True,
        "pool_recycle": 3600,
        "pool_size": 5,
        "max_overflow": 10,
    }


settings = get_settings()
engine = create_engine(settings.database_url, **_build_engine_kwargs(settings.database_url))
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, class_=Session)


def get_db() -> Generator[Session, None, None]:
    """Provide a transactional database session per FastAPI request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_database_connection() -> bool:
    """Verify database connectivity with a lightweight SELECT 1 probe."""
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return True
    except Exception:
        return False


def init_db() -> None:
    """Create database tables from ORM metadata if they do not exist."""
    # Import models so metadata registers every table before create_all.
    from app.models import prediction, symptom, user  # noqa: F401

    Base.metadata.create_all(bind=engine)


def seed_symptoms(db: Session) -> int:
    """Insert missing canonical symptoms into the database and return count added."""
    from app.models.symptom import Symptom

    existing_names = set(db.execute(select(Symptom.name)).scalars().all())
    added = 0
    for item in SYMPTOM_CATALOG:
        if item["name"] not in existing_names:
            db.add(
                Symptom(
                    name=item["name"],
                    description=item["description"],
                    is_active=True,
                )
            )
            added += 1
    if added:
        db.commit()
    return added


def seed_demo_user(db: Session) -> Any:
    """Ensure a default demo user exists for optional user_id linking."""
    from app.models.user import User

    existing = db.execute(select(User).where(User.username == "demo_user")).scalar_one_or_none()
    if existing is not None:
        return existing

    demo_hash = hashlib.sha256(b"healthtrack-demo-placeholder").hexdigest()
    user = User(
        username="demo_user",
        email="demo@healthtrack.local",
        password_hash=demo_hash,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def run_seed(db: Session) -> dict[str, int]:
    """Run all idempotent database seeders."""
    symptoms_added = seed_symptoms(db)
    seed_demo_user(db)
    return {"symptoms_added": symptoms_added}

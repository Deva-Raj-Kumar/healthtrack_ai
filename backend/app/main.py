"""FastAPI application entrypoint, middleware, and centralized error handling."""

import logging
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import APIRouter, FastAPI, Request, status
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import get_settings
from app.core.database import SessionLocal, check_database_connection, init_db, run_seed
from app.ml.predict import (
    InvalidSymptomError,
    ModelLoadError,
    PredictionError,
    load_model_artifact,
)
from app.routes.prediction import router as prediction_router
from app.routes.symptom import router as symptom_router
from app.schemas.prediction import HealthResponse

logger = logging.getLogger("healthtrack_ai")
logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize database schema, seed symptom catalog, and warm-load ML model."""
    settings = get_settings()

    try:
        init_db()
        with SessionLocal() as db:
            run_seed(db)
        logger.info("Database schema verified and symptom catalog seeded.")
    except Exception as exc:
        logger.warning("Database initialization skipped or unavailable on startup: %s", exc)

    try:
        load_model_artifact(str(settings.resolved_model_path))
        logger.info("ML model artifact loaded from %s", settings.resolved_model_path)
    except ModelLoadError as exc:
        logger.warning("ML model artifact unavailable on startup: %s", exc)

    yield


def create_app() -> FastAPI:
    """Construct and configure the FastAPI application instance."""
    settings = get_settings()

    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "Educational AI-powered symptom checker using Logistic Regression on synthetic "
            "binary symptom features. Not a medical diagnostic tool."
        ),
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @application.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        errors = exc.errors()
        message = "Invalid request payload."
        for err in errors:
            msg = str(err.get("msg", ""))
            if "Please enter at least one symptom" in msg:
                message = "Please enter at least one symptom"
                break
            if msg:
                message = msg.replace("Value error, ", "")
        return JSONResponse(
            status_code=422,
            content={"detail": message, "errors": jsonable_encoder(errors)},
        )

    @application.exception_handler(InvalidSymptomError)
    async def invalid_symptom_handler(
        _request: Request, exc: InvalidSymptomError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=422,
            content={"detail": str(exc)},
        )

    @application.exception_handler(ModelLoadError)
    async def model_load_handler(
        _request: Request, exc: ModelLoadError
    ) -> JSONResponse:
        logger.error("Model load failure: %s", exc)
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"detail": "Unable to predict conditions at this time"},
        )

    @application.exception_handler(PredictionError)
    async def prediction_error_handler(
        _request: Request, exc: PredictionError
    ) -> JSONResponse:
        logger.error("Prediction failure: %s", exc)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "Unable to predict conditions at this time"},
        )

    @application.exception_handler(SQLAlchemyError)
    async def sqlalchemy_error_handler(
        _request: Request, exc: SQLAlchemyError
    ) -> JSONResponse:
        logger.error("Database operation failed: %s", exc)
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"detail": "Database service is temporarily unavailable."},
        )

    @application.exception_handler(Exception)
    async def unhandled_exception_handler(
        _request: Request, exc: Exception
    ) -> JSONResponse:
        logger.exception("Unhandled server error: %s", exc)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "An unexpected internal error occurred."},
        )

    api_v1 = APIRouter(prefix="/api/v1")

    @api_v1.get("/health", response_model=HealthResponse, tags=["Health"])
    def health_check() -> HealthResponse:
        """Return API, database, and ML model readiness status."""
        db_ok = check_database_connection()
        model_ok = False
        model_name = settings.model_name
        model_version = settings.model_version
        try:
            artifact = load_model_artifact(str(settings.resolved_model_path))
            model_ok = True
            model_name = str(artifact.get("model_name", model_name))
            model_version = str(artifact.get("model_version", model_version))
        except ModelLoadError:
            model_ok = False

        overall_status = "healthy" if (db_ok and model_ok) else "degraded"
        return HealthResponse(
            status=overall_status,
            app_name=settings.app_name,
            app_version=settings.app_version,
            database_connected=db_ok,
            model_loaded=model_ok,
            model_name=model_name,
            model_version=model_version,
            timestamp=datetime.now(timezone.utc),
        )

    api_v1.include_router(symptom_router)
    api_v1.include_router(prediction_router)
    application.include_router(api_v1)

    return application


app = create_app()

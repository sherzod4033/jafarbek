from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.exceptions import install_exception_handlers
from app.routers import assignments, auth, courses, employees, health, reports, tests


def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(title=settings.app_name)
    install_exception_handlers(app)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    api_v1 = APIRouter(prefix=settings.api_v1_prefix)
    api_v1.include_router(health.router)
    api_v1.include_router(auth.router)
    api_v1.include_router(employees.router)
    api_v1.include_router(courses.router)
    api_v1.include_router(assignments.router)
    api_v1.include_router(tests.router)
    api_v1.include_router(reports.router)
    app.include_router(api_v1)

    return app


app = create_app()

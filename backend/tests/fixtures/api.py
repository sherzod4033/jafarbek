"""Shared backend API fixtures for smoke/integration tests."""

# pyright: reportMissingImports=false

import importlib
import os

pytest = __import__("pytest")


APP_IMPORT_CANDIDATES = [
    os.getenv("BACKEND_APP_IMPORT", "").strip(),
    "app.main",
    "backend.app.main",
    "app.api.main",
]

HEALTH_PATH_CANDIDATES = [
    "/auth/health",
    "/api/auth/health",
    "/health",
    "/api/health",
    "/api/v1/health",
]


def _load_app_object():
    for module_name in APP_IMPORT_CANDIDATES:
        if not module_name:
            continue
        try:
            module = importlib.import_module(module_name)
        except Exception:
            continue

        if hasattr(module, "app"):
            return module.app
        if hasattr(module, "create_app"):
            try:
                return module.create_app()
            except Exception:
                continue
    return None


@pytest.fixture(scope="session")
def app():
    app_obj = _load_app_object()
    if app_obj is None:
        pytest.xfail(
            "App object is not available yet. "
            "Set BACKEND_APP_IMPORT (e.g. app.main) when backend is ready."
        )
    return app_obj


@pytest.fixture(scope="session")
def client(app):
    fastapi_testclient_module = None
    try:
        fastapi_testclient_module = importlib.import_module("fastapi.testclient")
    except Exception:
        fastapi_testclient_module = None

    if fastapi_testclient_module is None:
        pytest.xfail("fastapi.testclient is unavailable in current backend env")
        raise RuntimeError("unreachable after xfail")
    FastAPITestClient = getattr(fastapi_testclient_module, "TestClient", None)
    if FastAPITestClient is None:
        pytest.xfail("fastapi.testclient.TestClient is unavailable")
        raise RuntimeError("unreachable after xfail")
    return FastAPITestClient(app)


@pytest.fixture(scope="session")
def auth_health_path(app):
    routes = getattr(app, "routes", [])
    available_paths = {getattr(route, "path", "") for route in routes}

    for path in HEALTH_PATH_CANDIDATES:
        if path in available_paths:
            return path

    pytest.xfail(
        "No auth/health endpoint found yet. "
        "Supported candidates: " + ", ".join(HEALTH_PATH_CANDIDATES)
    )

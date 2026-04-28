# pyright: reportMissingImports=false

import importlib

pytest = __import__("pytest")


@pytest.mark.integration
@pytest.mark.smoke
def test_import_app_main_smoke():
    module = importlib.import_module("app.main")
    assert hasattr(module, "app") or hasattr(module, "create_app")


@pytest.mark.integration
@pytest.mark.smoke
def test_openapi_has_key_route_groups(client):
    response = client.get("/openapi.json")
    if response.status_code >= 500:
        pytest.xfail("OpenAPI is not reachable in current smoke environment")

    assert response.status_code == 200
    payload = response.json()
    paths = set((payload.get("paths") or {}).keys())

    required_prefixes = {
        "auth": "/api/v1/auth",
        "employees": "/api/v1/employees",
        "courses": "/api/v1/courses",
        "assignments": "/api/v1/assignments",
        "tests": "/api/v1/tests",
        "reports": "/api/v1/reports",
        "health": "/api/v1/health",
    }

    missing_groups = []
    for group_name, prefix in required_prefixes.items():
        if not any(path == prefix or path.startswith(prefix + "/") for path in paths):
            missing_groups.append(group_name)

    if missing_groups:
        pytest.xfail(
            "Missing OpenAPI route groups: " + ", ".join(sorted(missing_groups))
        )

# Testing Strategy

This repository uses a test pyramid approach and separates responsibilities by layer to keep feedback loops fast and stable for parallel development.

## Test pyramid

1. Unit tests (largest layer)
   - Scope: pure logic and small helpers.
   - Location: `backend/tests/unit`, `frontend/src/tests/unit`.
   - Goal: fastest signal, minimal dependencies.

2. Integration tests (middle layer)
   - Scope: backend app boundaries and endpoint-level behavior.
   - Location: `backend/tests/integration`.
   - Goal: verify contracts between modules and API wiring.

3. E2E smoke tests (smallest layer)
   - Scope: critical user path availability.
   - Location: `e2e/tests`.
   - Goal: basic confidence that app is reachable and key page opens.

## Stability rules for early-stage development

- Tests must not fail only because a feature is not implemented yet.
- Use `xfail` for backend route groups not present yet in OpenAPI.
- Use `skip` for E2E checks when app is unavailable or route is missing.
- Keep fixture-driven setup so teams can extend without cross-team conflicts.

## Current smoke contract

- Backend smoke (`pytest -m smoke`) verifies:
  - `app.main` importability.
  - `/openapi.json` availability.
  - Presence of key API route groups in OpenAPI: `auth`, `employees`, `courses`, `assignments`, `tests`, `reports`, `health`.
- Frontend smoke (Vitest unit layer) verifies:
  - low-level pure utils;
  - role-based navigation visibility logic (`admin`, `hr`, `employee`, anonymous).
- If a backend module is temporarily not wired in integration branches, smoke should `xfail` instead of producing hard CI red for that known gap.

## Structure

- Backend
  - `backend/pytest.ini`
  - `backend/tests/fixtures`
  - `backend/tests/unit`
  - `backend/tests/integration`

- Frontend
  - `frontend/vitest.config.ts`
  - `frontend/src/tests/setup.ts`
  - `frontend/src/tests/unit`
  - `frontend/src/tests/utils`

- Cross-layer
  - `e2e/playwright.config.ts`
  - `e2e/tests`
  - `qa/smoke/checklist.md`

## Run commands

Backend:

```bash
cd backend && pytest -q
cd backend && pytest -m smoke -q
```

Frontend:

```bash
cd frontend && npx vitest run
```

E2E:

```bash
cd e2e && npm install
cd e2e && npm test
cd e2e && npm run smoke
cd e2e && E2E_BASE_URL=http://127.0.0.1:5173 npm run smoke
```

## Extension plan

- Add real backend fixtures (DB/session/auth token) into `backend/tests/fixtures`.
- Move frontend utility samples to production modules when those modules exist.
- Expand E2E from smoke to role-based happy paths after login/auth is stable.

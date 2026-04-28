# MVP Smoke Checklist

## 1) Environment readiness
- Ensure backend dependencies are installed.
- Ensure frontend dependencies are installed.
- Ensure test tools are available: pytest, vitest, playwright.

Known local creds from seed (`backend/app/database/seeds/seed_mvp.py`):
- `admin` / `admin123` (role: `admin`)
- `jsmith` / `hr123` (role: `hr`)
- `jdoe` / `employee123` (role: `employee`)

## 2) Backend smoke
1. Start backend service (project-specific command).
2. Run smoke test subset:
   - `cd backend && pytest -m smoke -q`
3. Expected result:
   - Green pass when `app.main` imports and OpenAPI is available.
   - OpenAPI route groups are present for: `auth`, `employees`, `courses`, `assignments`, `tests`, `reports`, `health`.
   - `xfail` is acceptable only for not-yet-wired backend modules in early-stage branches.

Key backend route roots to verify (`/api/v1`):
- `/api/v1/health`
- `/api/v1/auth/*`
- `/api/v1/employees/*`
- `/api/v1/courses/*`
- `/api/v1/assignments*` and `/api/v1/employees/{id}/assignments`
- `/api/v1/tests/*`
- `/api/v1/reports/*`

## 3) Frontend smoke
1. Start frontend app (project-specific command).
2. Run unit tests:
   - `cd frontend && npx vitest run`
3. Expected result:
   - Guard/utils tests pass.
   - Role-based sidebar nav logic is validated for `admin`, `hr`, `employee`, and unauthenticated state.

## 4) E2E smoke
1. Keep frontend running on `E2E_BASE_URL` (default: `http://127.0.0.1:5173`).
2. Run E2E smoke:
   - `cd e2e && npm install`
   - `cd e2e && npm run smoke`
   - full suite: `cd e2e && npm test`
3. Expected result:
   - Pass if `/login` route is available.
   - Skip if app is down or route is not implemented.

## 5) Release gate (minimum)
- Backend smoke: pass or expected xfail only.
- Frontend unit tests: pass.
- E2E smoke: pass or expected skip only.
- No unexpected failures.

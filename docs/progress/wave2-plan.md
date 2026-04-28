# Wave 2 Plan: A3/A4/A5/A6/A7 Parallel Delivery

Цель Wave 2: реализовать backend и frontend функциональность MVP без конфликтов, опираясь на фиксированные контракты в `docs/contracts/*`.

## 1) Участники и зоны ответственности

- **A3 (Backend Core/Auth)**: `backend/app/main.py`, `backend/app/core/*`, `backend/app/routers/auth.py`, `backend/app/services/auth_service.py`, `backend/app/schemas/auth.py`
- **A4 (Backend HR Domain)**: Employees/Courses/Assignments роутеры, сервисы и схемы
- **A5 (Backend Testing/Reports)**: Tests/Reports роутеры, сервисы и схемы
- **A6 (Frontend Shell/Auth)**: app-shell, router guards, `apiClient`, `authService`, Login/layout
- **A7 (Frontend Features)**: бизнес-страницы и feature-сервисы

## 2) Порядок слияния (merge order)

Порядок обязателен, чтобы минимизировать rebase-конфликты.

1. **A3 -> `develop`**
   - Причина: задает auth middleware, JWT-зависимости, формат ошибок и базовые dependency hooks.
   - Gate: `POST /auth/login`, `GET /auth/me`, единый error envelope.

2. **A6 -> `develop`**
   - Причина: после A3 сразу закрепляет авторизационный клиент и guards по реальному API.
   - Gate: login/logout flow, хранение токена, auto-redirect по 401.

3. **A4 -> `develop`**
   - Причина: основной HR-домен (Employees/Courses/Assignments), от которого зависит A7.
   - Gate: все CRUD/list endpoint из контракта + RBAC для HR/Admin/Employee.

4. **A5 -> `develop`**
   - Причина: Tests/Reports логически опираются на employees/courses/assignments и auth.
   - Gate: получение теста, submit с автопроверкой, 3 report endpoint.

5. **A7 -> `develop`**
   - Причина: интеграция UI после стабилизации backend endpoint.
   - Gate: страницы Employees/Courses/Test/Reports/Profile работают на реальном API.

## 3) Технический график интеграции

- **Step 0 (Freeze contracts)**: зафиксировать `api-mvp.md` и `rbac-matrix.md`, запрет на несовместимые изменения.
- **Step 1 (A3+A6 sync)**: ежедневная сверка auth-поведения (`401/403`, refresh-политика если появится).
- **Step 2 (A4+A5 sync)**: согласовать use-case пересечения (назначения -> доступ к тесту -> попадание в отчет).
- **Step 3 (A7 integration window)**: A7 подключает все сервисы только после green contract-check на backend.
- **Step 4 (Stabilization)**: bugfix-only режим, изменения контракта только через coordinator.

## 4) Правила anti-conflict для веток

- Ветки: `wave2/a3-auth`, `wave2/a4-hr-domain`, `wave2/a5-testing-reports`, `wave2/a6-frontend-shell`, `wave2/a7-frontend-features`.
- Запрещено изменять файлы вне своего ownership без handoff-коммита от владельца.
- Любое изменение DTO/статусов/ролей сначала в `docs/contracts/*`, затем код.
- Frontend (A6/A7) не создает «временные» поля ответа, которых нет в контракте.
- Backend (A3/A4/A5) не меняет коды статусов после того, как endpoint помечен как integrated.

## 5) Merge checklist (обязателен для каждого PR)

- `Contract Check`: endpoint, DTO, статус-коды и error format совпадают с `api-mvp.md`.
- `RBAC Check`: права совпадают с `rbac-matrix.md`.
- `Ownership Check`: нет правок в чужих директориях без согласованного handoff.
- `Smoke Check`: базовые сценарии модуля проходят локально.
- `No Drift`: нет незадокументированных расхождений между frontend service types и backend schema.

## 6) Точки синхронизации между агентами

- **A3 <-> A4/A5**: общие dependency helper для текущего пользователя и role-guard.
- **A4 <-> A5**: статус назначения (`assigned|in_progress|completed`) и его влияние на тесты/отчеты.
- **A3 <-> A6/A7**: обработка `401/403`, структура `MeResponse`, поле `role`.
- **A4/A5 <-> A7**: пагинация (`items/page/page_size/total`) и query-параметры фильтров.
- **Все -> Coordinator**: любые контрактные изменения идут только через PR в `docs/contracts/*`.

## 7) Критерий завершения Wave 2

- Все endpoint из MVP-контракта реализованы и доступны.
- RBAC совпадает с матрицей без исключений.
- A6/A7 работают против реального backend без моков.
- Нет открытых блокеров по merge-конфликтам между A3/A4/A5/A6/A7.

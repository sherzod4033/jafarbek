# План субагентов для реализации MVP

## 0) Что проанализировано

- В репозитории сейчас есть один основной артефакт: `architecture.md`.
- Архитектура зафиксирована как React + FastAPI + PostgreSQL с модулями Auth, Employees, Courses/Assignments, Tests, Reports.

## 1) Оптимальное количество субагентов

Для скорости и минимума конфликтов: **8 исполнительных + 1 координатор**.

Координатор не пишет фичи, а управляет контрактами и зависимостями.

## 2) Границы владения (чтобы не мешали друг другу)

### A0 - Coordinator (оркестратор)

- Ownership: `docs/contracts/*`, `docs/progress/*`
- Задача: фиксировать API/DTO, RBAC-матрицу, правила именования и порядок слияния.

### A1 - Infra/DevOps

- Ownership: `infra/*`, `scripts/dev/*`, `backend/.env.example`, `frontend/.env.example`
- Задача: локальная среда, docker-compose, healthchecks, команды запуска/сброса.

### A2 - Database

- Ownership: `backend/alembic/*`, `backend/app/database/*`, `backend/app/models/*`
- Задача: схема БД, миграции, индексы, seed-данные.

### A3 - Backend Core/Auth

- Ownership: `backend/app/main.py`, `backend/app/core/*`, `backend/app/routers/auth.py`, `backend/app/services/auth_service.py`, `backend/app/schemas/auth.py`
- Задача: конфиг, security, JWT, login/me, базовая обработка ошибок.

### A4 - Backend HR Domain

- Ownership: `backend/app/routers/employees.py`, `backend/app/routers/courses.py`, `backend/app/routers/assignments.py`, `backend/app/services/employee_service.py`, `backend/app/services/course_service.py`, `backend/app/services/assignment_service.py`, `backend/app/schemas/employee.py`, `backend/app/schemas/course.py`, `backend/app/schemas/assignment.py`
- Задача: CRUD сотрудников, курсы, назначения, HR-ограничения доступа.

### A5 - Backend Testing/Reports

- Ownership: `backend/app/routers/tests.py`, `backend/app/routers/reports.py`, `backend/app/services/test_service.py`, `backend/app/services/report_service.py`, `backend/app/schemas/test.py`, `backend/app/schemas/report.py`
- Задача: выдача тестов, submit и автопроверка, агрегированные отчеты.

### A6 - Frontend Shell/Auth

- Ownership: `frontend/src/app/*`, `frontend/src/router/*`, `frontend/src/services/apiClient.ts`, `frontend/src/services/authService.ts`, `frontend/src/pages/LoginPage/*`, `frontend/src/components/layout/*`
- Задача: каркас приложения, guard-маршрутизация, сессия и авторизация.

### A7 - Frontend Features

- Ownership: `frontend/src/pages/{DashboardPage,EmployeesPage,CoursesPage,TestPage,ReportsPage,ProfilePage}/*`, `frontend/src/services/{employeeService,courseService,assignmentService,testService,reportService}.ts`, `frontend/src/components/{tables,forms,common}/*`
- Задача: все бизнес-экраны и интеграция с API.

### A8 - QA

- Ownership: `backend/tests/*`, `frontend/src/tests/*`, `e2e/tests/*`, `qa/smoke/*`
- Задача: unit/integration/e2e, контрактные проверки, smoke-чеклист.

## 3) Контракты между агентами

- DB -> Backend: фиксированные таблицы/связи/enum (`assignments.status`: `assigned|in_progress|completed`).
- Backend -> Frontend: стабильные DTO + коды ошибок + пагинация.
- Infra -> Все: единый запуск `up/migrate/seed/reset-db`.
- QA -> Все: критерии приемки и обязательные тестовые сценарии.

## 4) Порядок запуска для максимальной скорости

### Волна 1 (параллельно)

- A1 Infra
- A2 Database
- A6 Frontend Shell/Auth (пока с моками контрактов)
- A8 QA (скелет тестов + contract tests)

### Волна 2 (параллельно, после фиксации контрактов)

- A3 Backend Core/Auth
- A4 Backend HR Domain
- A5 Backend Testing/Reports
- A7 Frontend Features

### Волна 3 (интеграция)

- A8 QA: full integration + e2e
- A0 Coordinator: финальная сверка DoD по всем модулям

## 5) Общие правила anti-conflict

- Один агент = только свои пути из ownership.
- Запрещено менять чужие файлы без handoff через координатора.
- Любые изменения API/DTO только через `docs/contracts/*`.
- Миграции БД: одна задача/одна миграция/один reviewer.
- Перед merge: contract-check + smoke-check обязательны.

## 6) Definition of Done проекта

- Работают все MVP endpoints из `architecture.md`.
- Frontend реализует 7 страниц: Login, Dashboard, Employees, Courses, Test, Reports, Profile.
- JWT/RBAC корректны для ролей HR/Admin и Employee.
- Проходят unit + integration + e2e smoke.
- Проект поднимается локально одной командой через dev-скрипт.

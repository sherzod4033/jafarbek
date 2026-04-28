# MVP Database Schema

## Stack

- Python 3.11+
- SQLAlchemy 2.x (declarative `Mapped` style)
- PostgreSQL (via `psycopg`)
- Alembic migrations in `backend/alembic/versions`

## Canonical Tables

### `users`

- `id` (PK)
- `username` (unique)
- `password_hash`
- `role` (PostgreSQL enum: `hr | admin | employee`)
- `employee_id` (nullable, unique, FK -> `employees.id`, on delete set null)

### `departments`

- `id` (PK)
- `name`

### `employees`

- `id` (PK)
- `full_name`
- `position`
- `department_id` (FK -> `departments.id`, restrict delete)
- `hire_date`
- `status` (default: `active`)

### `courses`

- `id` (PK)
- `title`
- `description` (nullable)
- `created_at` (default: `now()`)

### `tests`

- `id` (PK)
- `course_id` (FK -> `courses.id`, unique, cascade delete)
- `title`
- `passing_score` (default: `70`, check: `0..100`)

### `questions`

- `id` (PK)
- `test_id` (FK -> `tests.id`, cascade delete)
- `question_text`
- `option_a`, `option_b`, `option_c`, `option_d`
- `correct_option` (PostgreSQL enum: `a | b | c | d`)

### `assignments`

- `id` (PK)
- `employee_id` (FK -> `employees.id`, cascade delete)
- `course_id` (FK -> `courses.id`, cascade delete)
- `assigned_at` (default: `now()`)
- `status` (PostgreSQL enum: `assigned | in_progress | completed`)
- Unique pair: `(employee_id, course_id)`

### `test_results`

- `id` (PK)
- `employee_id` (FK -> `employees.id`, cascade delete)
- `test_id` (FK -> `tests.id`, cascade delete)
- `score` (check: `0..100`)
- `passed`
- `completed_at` (default: `now()`)

## Migrations

- `20260309_0001_initial_schema.py` - creates canonical enums and all tables with PK/FK/UQ/check constraints.

## Canonical Constraints

- `users.username` is unique.
- `users.employee_id` is nullable + unique FK.
- `users.role` enum: `hr | admin | employee`.
- `assignments.status` enum: `assigned | in_progress | completed`.
- `assignments` unique pair: `(employee_id, course_id)`.
- `tests.course_id` is unique.
- `tests.passing_score` in range `0..100`.
- `questions.correct_option` enum: `a | b | c | d`.
- `test_results.score` in range `0..100`.

## Seed

Seed script: `backend/app/database/seeds/seed_mvp.py`

- Run as module: `python -m app.database.seeds.seed_mvp`
- Idempotent check by username (`jdoe`)
- Creates: 2 departments, 2 employees, 3 users, 1 course, 1 test, 2 questions, 2 assignments, 1 test result

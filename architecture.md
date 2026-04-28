# Итоговая архитектура MVP

## 1. Назначение системы

**Система адаптации и обучения персонала промышленного предприятия** автоматизирует процессы, которые обычно ведутся в Excel и на бумаге:

- учет сотрудников и их организационной структуры;
- назначение программ обучения и инструктажей;
- прохождение тестирования;
- контроль статусов и формирование отчетности для HR.

## 2. Границы MVP

В состав MVP входят:

- web-интерфейс для HR/администратора и сотрудника;
- backend API с бизнес-логикой;
- реляционная база данных PostgreSQL;
- JWT-аутентификация и ролевой доступ.

Вне MVP (можно добавить позже):

- уведомления (email/мессенджеры);
- файловый архив инструкций и версионирование документов;
- расширенная аналитика и BI-дашборды;
- интеграции с ERP/HRM.

## 3. Архитектурный стиль

Принят стиль: **трехуровневая клиент-серверная архитектура**.

```text
Пользователь (HR, сотрудник)
        |
        v
Frontend (React)
        |
        v  HTTPS / JSON
Backend (FastAPI)
        |
        v  SQLAlchemy
Database (PostgreSQL)
```

Преимущества для дипломного проекта:

- простая и понятная структура ответственности;
- быстрая реализация MVP;
- возможность масштабирования без смены базовой архитектуры.

## 4. Роли и права доступа

### HR / Администратор

- управление сотрудниками;
- создание и назначение обучения;
- просмотр результатов тестов;
- формирование отчетов.

### Сотрудник

- просмотр назначенных курсов;
- прохождение тестов;
- просмотр личных результатов.

## 5. Функциональные модули

1. **Auth**: вход, выдача JWT, получение профиля пользователя.
2. **Employees**: CRUD сотрудников и привязка к отделам.
3. **Courses & Assignments**: управление курсами и назначениями.
4. **Testing**: получение теста, отправка ответов, автопроверка.
5. **Reports**: сводка по прохождению и статистика по отделам.

## 6. Логическая структура backend

```text
backend/
  app/
    main.py
    core/
      config.py
      security.py
    database/
      session.py
      base.py
    models/
      user.py
      department.py
      employee.py
      course.py
      test.py
      question.py
      assignment.py
      test_result.py
    schemas/
      auth.py
      employee.py
      course.py
      test.py
      report.py
    services/
      auth_service.py
      assignment_service.py
      test_service.py
      report_service.py
    routers/
      auth.py
      employees.py
      courses.py
      assignments.py
      tests.py
      reports.py
```

Принцип: `router -> service -> model/repository`, где:

- `routers` принимают HTTP-запросы;
- `services` реализуют бизнес-правила;
- `models` описывают структуру хранения данных.

## 7. Логическая структура frontend

```text
frontend/
  src/
    app/
    pages/
      LoginPage
      DashboardPage
      EmployeesPage
      CoursesPage
      TestPage
      ReportsPage
      ProfilePage
    components/
      layout/
      tables/
      forms/
      common/
    services/
      apiClient.ts
      authService.ts
      employeeService.ts
      courseService.ts
      testService.ts
      reportService.ts
    router/
      index.tsx
      guards.tsx
    hooks/
    utils/
```

Принцип: UI-компоненты не содержат тяжелой бизнес-логики; взаимодействие с API инкапсулируется в `services`.

## 8. Модель данных (PostgreSQL)

### Таблицы

- `users` (`id`, `username`, `password_hash`, `role`, `employee_id`)
- `departments` (`id`, `name`)
- `employees` (`id`, `full_name`, `position`, `department_id`, `hire_date`, `status`)
- `courses` (`id`, `title`, `description`, `created_at`)
- `tests` (`id`, `course_id`, `title`, `passing_score`)
- `questions` (`id`, `test_id`, `question_text`, `option_a`, `option_b`, `option_c`, `option_d`, `correct_option`)
- `assignments` (`id`, `employee_id`, `course_id`, `assigned_at`, `status`)
- `test_results` (`id`, `employee_id`, `test_id`, `score`, `passed`, `completed_at`)

### Ключевые связи

- `departments (1) -> (N) employees`
- `employees (1) -> (1) users`
- `courses (1) -> (1) tests`
- `tests (1) -> (N) questions`
- `employees (N) <-> (N) courses` через `assignments`
- `employees (1) -> (N) test_results`

### Статусы назначения (`assignments.status`)

- `assigned`
- `in_progress`
- `completed`

## 9. Контракты API (минимум для MVP)

### Auth

- `POST /auth/login`
- `GET /auth/me`

### Employees

- `GET /employees`
- `POST /employees`
- `GET /employees/{id}`
- `PUT /employees/{id}`
- `DELETE /employees/{id}`

### Courses

- `GET /courses`
- `POST /courses`
- `GET /courses/{id}`

### Assignments

- `POST /assignments`
- `GET /assignments`
- `GET /employees/{id}/assignments`

### Tests

- `GET /tests/{id}`
- `POST /tests/{id}/submit`

### Reports

- `GET /reports/summary`
- `GET /reports/employees-progress`
- `GET /reports/department-stats`

## 10. Основные бизнес-сценарии

1. HR создает сотрудника и учетную запись.
2. HR назначает сотруднику курс.
3. Сотрудник открывает курс и проходит тест.
4. Backend проверяет ответы, считает балл, сохраняет `test_results`.
5. HR получает отчет по прохождению и успеваемости.

## 11. Безопасность

- JWT access token в заголовке `Authorization: Bearer <token>`;
- хранение паролей только в виде хеша (`bcrypt`/`passlib`);
- проверка роли на защищенных эндпоинтах;
- валидация входных данных через Pydantic;
- базовый аудит действий (логирование входов и критичных операций).

## 12. Нефункциональные требования

- **Поддерживаемость**: модульная структура backend/frontend;
- **Масштабируемость**: добавление новых ролей и модулей без рефакторинга ядра;
- **Производительность**: оптимизированные SQL-запросы и пагинация списков;
- **Надежность**: миграции БД (Alembic), обработка ошибок API, журналирование.

## 13. Рекомендуемый стек

### Frontend

- React
- React Router
- Axios
- Tailwind CSS (или Material UI)

### Backend

- FastAPI
- SQLAlchemy
- Pydantic
- Uvicorn
- python-jose (или PyJWT)
- passlib + bcrypt

### Database & Infra

- PostgreSQL
- Alembic
- Docker (опционально для демонстрации/деплоя)

## 14. Итоговая формулировка для пояснительной записки

Архитектура системы реализована по трехуровневой клиент-серверной модели и включает frontend-уровень (React), backend-уровень (FastAPI) и уровень хранения данных (PostgreSQL). Frontend обеспечивает пользовательский интерфейс и взаимодействие с API, backend реализует бизнес-логику, авторизацию и обработку данных, а PostgreSQL отвечает за надежное хранение сущностей предметной области. Выбранная архитектура обеспечивает простоту реализации MVP, удобство сопровождения и возможность дальнейшего функционального расширения.

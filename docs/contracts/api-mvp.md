# API MVP Contract (Wave 2)

Источник: `architecture.md` (MVP модули Auth, Employees, Courses, Assignments, Tests, Reports).

## 1) Общие правила API

- Base URL: `/api/v1`
- Формат: `application/json; charset=utf-8`
- Аутентификация: `Authorization: Bearer <access_token>`
- Роли: `admin`, `hr`, `employee`
- Дата/время: ISO 8601 UTC (`2026-03-09T12:00:00Z`)
- Пагинация (для списков): `page` (>=1), `page_size` (1..100), `sort`, `order`

### 1.1 Единый формат ошибок

Любая ошибка возвращается в одном формате:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "details": [
      {
        "field": "full_name",
        "issue": "Field is required"
      }
    ],
    "request_id": "c8f8f9f1-8b0b-4f8f-b8c2-0b4ea763e2e7",
    "timestamp": "2026-03-09T09:12:33Z"
  }
}
```

Коды ошибок для MVP:

- `UNAUTHORIZED` -> `401`
- `FORBIDDEN` -> `403`
- `NOT_FOUND` -> `404`
- `CONFLICT` -> `409`
- `VALIDATION_ERROR` -> `422`
- `RATE_LIMITED` -> `429`
- `INTERNAL_ERROR` -> `500`

## 2) DTO (канонические структуры)

## 2.1 Auth

### `LoginRequest`

```json
{
  "username": "hr_ivanov",
  "password": "string"
}
```

### `LoginResponse`

```json
{
  "access_token": "jwt-token",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": {
    "id": 12,
    "username": "hr_ivanov",
    "role": "hr",
    "employee_id": 45
  }
}
```

### `MeResponse`

```json
{
  "id": 12,
  "username": "hr_ivanov",
  "role": "hr",
  "employee_id": 45
}
```

## 2.2 Employees

### `EmployeeCreateRequest`

```json
{
  "full_name": "Иван Петров",
  "position": "Слесарь",
  "department_id": 3,
  "hire_date": "2025-10-01",
  "status": "active"
}
```

### `EmployeeUpdateRequest`

```json
{
  "full_name": "Иван Петров",
  "position": "Старший слесарь",
  "department_id": 3,
  "hire_date": "2025-10-01",
  "status": "active"
}
```

### `EmployeeResponse`

```json
{
  "id": 45,
  "full_name": "Иван Петров",
  "position": "Старший слесарь",
  "department_id": 3,
  "department_name": "Цех 3",
  "hire_date": "2025-10-01",
  "status": "active"
}
```

## 2.3 Courses

### `CourseCreateRequest`

```json
{
  "title": "Охрана труда 101",
  "description": "Базовый вводный курс"
}
```

### `CourseResponse`

```json
{
  "id": 7,
  "title": "Охрана труда 101",
  "description": "Базовый вводный курс",
  "created_at": "2026-03-09T08:00:00Z"
}
```

## 2.4 Assignments

### `AssignmentCreateRequest`

```json
{
  "employee_id": 45,
  "course_id": 7
}
```

### `AssignmentResponse`

```json
{
  "id": 120,
  "employee_id": 45,
  "employee_name": "Иван Петров",
  "course_id": 7,
  "course_title": "Охрана труда 101",
  "assigned_at": "2026-03-09T08:10:00Z",
  "status": "assigned"
}
```

Допустимые `status`: `assigned`, `in_progress`, `completed`.

## 2.5 Tests

### `TestQuestion`

```json
{
  "id": 501,
  "question_text": "Какой огнетушитель используется при электроустановках?",
  "option_a": "Водный",
  "option_b": "Порошковый",
  "option_c": "Пенный",
  "option_d": "Аэрозольный"
}
```

### `TestResponse`

```json
{
  "id": 20,
  "course_id": 7,
  "title": "Тест: Охрана труда 101",
  "passing_score": 70,
  "questions": [
    {
      "id": 501,
      "question_text": "Какой огнетушитель используется при электроустановках?",
      "option_a": "Водный",
      "option_b": "Порошковый",
      "option_c": "Пенный",
      "option_d": "Аэрозольный"
    }
  ]
}
```

### `TestSubmitRequest`

```json
{
  "answers": [
    {
      "question_id": 501,
      "selected_option": "b"
    }
  ]
}
```

### `TestSubmitResponse`

```json
{
  "test_id": 20,
  "employee_id": 45,
  "score": 80,
  "passed": true,
  "completed_at": "2026-03-09T08:45:00Z"
}
```

## 2.6 Reports

### `SummaryReportResponse`

```json
{
  "total_employees": 320,
  "total_assignments": 540,
  "completed_assignments": 410,
  "completion_rate": 75.93,
  "average_score": 78.4
}
```

### `EmployeeProgressItem`

```json
{
  "employee_id": 45,
  "full_name": "Иван Петров",
  "department_name": "Цех 3",
  "assigned_courses": 4,
  "completed_courses": 3,
  "completion_rate": 75.0,
  "average_score": 80.0
}
```

### `DepartmentStatsItem`

```json
{
  "department_id": 3,
  "department_name": "Цех 3",
  "employees_total": 42,
  "assignments_total": 86,
  "completed_total": 67,
  "completion_rate": 77.91,
  "average_score": 79.2
}
```

## 3) Endpoint Contract (MVP)

## 3.1 Auth

### `POST /api/v1/auth/login`

- Request: `LoginRequest`
- `200`: `LoginResponse`
- `401`: `UNAUTHORIZED` (неверный логин/пароль)
- `422`: `VALIDATION_ERROR`
- `429`: `RATE_LIMITED`

### `GET /api/v1/auth/me`

- Header: `Authorization: Bearer <token>`
- `200`: `MeResponse`
- `401`: `UNAUTHORIZED`

## 3.2 Employees

### `GET /api/v1/employees`

- Query: `page`, `page_size`, `department_id?`, `status?`, `search?`
- `200`:

```json
{
  "items": [
    {
      "id": 45,
      "full_name": "Иван Петров",
      "position": "Старший слесарь",
      "department_id": 3,
      "department_name": "Цех 3",
      "hire_date": "2025-10-01",
      "status": "active"
    }
  ],
  "page": 1,
  "page_size": 20,
  "total": 320
}
```

- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN`

### `POST /api/v1/employees`

- Request: `EmployeeCreateRequest`
- `201`: `EmployeeResponse`
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN`
- `409`: `CONFLICT` (дубликат учетной записи/привязки)
- `422`: `VALIDATION_ERROR`

### `GET /api/v1/employees/{id}`

- Path: `id` (int)
- `200`: `EmployeeResponse`
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN`
- `404`: `NOT_FOUND`

### `PUT /api/v1/employees/{id}`

- Request: `EmployeeUpdateRequest`
- `200`: `EmployeeResponse`
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN`
- `404`: `NOT_FOUND`
- `422`: `VALIDATION_ERROR`

### `DELETE /api/v1/employees/{id}`

- `204`: no body
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN`
- `404`: `NOT_FOUND`

## 3.3 Courses

### `GET /api/v1/courses`

- Query: `page`, `page_size`, `search?`
- `200`: paginated `CourseResponse[]`
- `401`: `UNAUTHORIZED`

### `POST /api/v1/courses`

- Request: `CourseCreateRequest`
- `201`: `CourseResponse`
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN`
- `422`: `VALIDATION_ERROR`

### `GET /api/v1/courses/{id}`

- `200`: `CourseResponse`
- `401`: `UNAUTHORIZED`
- `404`: `NOT_FOUND`

## 3.4 Assignments

### `POST /api/v1/assignments`

- Request: `AssignmentCreateRequest`
- `201`: `AssignmentResponse`
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN`
- `404`: `NOT_FOUND` (employee/course)
- `409`: `CONFLICT` (уже назначено)
- `422`: `VALIDATION_ERROR`

### `GET /api/v1/assignments`

- Query: `page`, `page_size`, `employee_id?`, `course_id?`, `status?`
- `200`: paginated `AssignmentResponse[]`
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN`

### `GET /api/v1/employees/{id}/assignments`

- `200`: paginated `AssignmentResponse[]`
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN` (employee может читать только свои назначения)
- `404`: `NOT_FOUND`

## 3.5 Tests

### `GET /api/v1/tests/{id}`

- `200`: `TestResponse`
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN` (нет назначения/доступа к тесту)
- `404`: `NOT_FOUND`

### `POST /api/v1/tests/{id}/submit`

- Request: `TestSubmitRequest`
- `200`: `TestSubmitResponse`
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN`
- `404`: `NOT_FOUND`
- `409`: `CONFLICT` (тест уже завершен)
- `422`: `VALIDATION_ERROR`

## 3.6 Reports

### `GET /api/v1/reports/summary`

- `200`: `SummaryReportResponse`
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN`

### `GET /api/v1/reports/employees-progress`

- Query: `page`, `page_size`, `department_id?`, `status?`, `search?`
- `200`: paginated `EmployeeProgressItem[]`
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN`

### `GET /api/v1/reports/department-stats`

- `200`: `DepartmentStatsItem[]`
- `401`: `UNAUTHORIZED`
- `403`: `FORBIDDEN`

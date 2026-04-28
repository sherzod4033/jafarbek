# RBAC Matrix (MVP)

Роли:

- `admin` - полный доступ к HR-функциям и отчетам.
- `hr` - полный доступ к HR-функциям и отчетам.
- `employee` - доступ только к своим данным, назначениям, тестам и профилю.

Обозначения:

- `ALLOW` - доступ разрешен.
- `ALLOW_SELF` - разрешено только для своей сущности (свой `employee_id`).
- `DENY` - доступ запрещен.

| Module | Endpoint | admin | hr | employee | Ограничение/условие |
|---|---|---|---|---|---|
| Auth | `POST /api/v1/auth/login` | ALLOW | ALLOW | ALLOW | Публичный вход |
| Auth | `GET /api/v1/auth/me` | ALLOW | ALLOW | ALLOW | Требуется валидный JWT |
| Employees | `GET /api/v1/employees` | ALLOW | ALLOW | DENY | Список сотрудников только HR/Admin |
| Employees | `POST /api/v1/employees` | ALLOW | ALLOW | DENY | Создание сотрудника только HR/Admin |
| Employees | `GET /api/v1/employees/{id}` | ALLOW | ALLOW | ALLOW_SELF | Employee читает только свой профиль |
| Employees | `PUT /api/v1/employees/{id}` | ALLOW | ALLOW | DENY | Редактирование только HR/Admin |
| Employees | `DELETE /api/v1/employees/{id}` | ALLOW | ALLOW | DENY | Удаление только HR/Admin |
| Courses | `GET /api/v1/courses` | ALLOW | ALLOW | ALLOW | Справочник курсов доступен всем аутентифицированным |
| Courses | `POST /api/v1/courses` | ALLOW | ALLOW | DENY | Создание курса только HR/Admin |
| Courses | `GET /api/v1/courses/{id}` | ALLOW | ALLOW | ALLOW | Доступ при аутентификации |
| Assignments | `POST /api/v1/assignments` | ALLOW | ALLOW | DENY | Назначения создает только HR/Admin |
| Assignments | `GET /api/v1/assignments` | ALLOW | ALLOW | DENY | Глобальный список назначений только HR/Admin |
| Assignments | `GET /api/v1/employees/{id}/assignments` | ALLOW | ALLOW | ALLOW_SELF | Employee читает только свои назначения |
| Tests | `GET /api/v1/tests/{id}` | ALLOW | ALLOW | ALLOW_SELF | Employee только тесты из своих назначений |
| Tests | `POST /api/v1/tests/{id}/submit` | DENY | DENY | ALLOW_SELF | Прохождение тестов только сотрудником по своему назначению |
| Reports | `GET /api/v1/reports/summary` | ALLOW | ALLOW | DENY | Отчеты только HR/Admin |
| Reports | `GET /api/v1/reports/employees-progress` | ALLOW | ALLOW | DENY | Отчеты только HR/Admin |
| Reports | `GET /api/v1/reports/department-stats` | ALLOW | ALLOW | DENY | Отчеты только HR/Admin |

## Правила применения (обязательные)

- Любой `DENY` возвращает `403 FORBIDDEN` с `error.code=FORBIDDEN`.
- Любой запрос без/с невалидным токеном возвращает `401 UNAUTHORIZED`.
- Для `ALLOW_SELF` сервис обязан сравнивать path `id` (или доменный owner) с `token.employee_id`.
- Для `employee` запрещены массовые выборки персонала, назначений и отчетов.
- Для `Tests submit` HR/Admin не должны обходить процесс сотрудника: только read-only проверка результатов через отчеты.

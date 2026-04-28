from __future__ import annotations

import random
from datetime import date, datetime, timedelta, timezone
from itertools import product

from sqlalchemy import select

from app.core.security import hash_password
from app.database.session import SessionLocal
from app.models.assignments import Assignment
from app.models.courses import Course
from app.models.departments import Department
from app.models.employees import Employee
from app.models.enums import AssignmentStatus, QuestionOption, UserRole
from app.models.questions import Question
from app.models.test_results import TestResult
from app.models.tests import Test
from app.models.users import User


FIRST_NAMES = [
    "Фируз",
    "Далер",
    "Шахром",
    "Рустам",
    "Сорбон",
    "Исмоил",
    "Азиз",
    "Фаррух",
    "Комрон",
    "Бехруз",
    "Мехродж",
    "Нозим",
    "Муниса",
    "Шахноза",
    "Мадина",
    "Ситора",
    "Фотима",
    "Нилуфар",
    "Гулрухсор",
    "Мехринисо",
    "Сабина",
    "Рано",
    "Дилором",
    "Зулайхо",
]

LAST_NAMES = [
    "Саидова",
    "Рахмонов",
    "Каримов",
    "Назаров",
    "Абдуллоев",
    "Шарипов",
    "Камолов",
    "Исмоилов",
    "Юсуфов",
    "Файзуллоев",
    "Нурматов",
    "Бобоев",
    "Олимов",
    "Хайдаров",
    "Мирзоев",
    "Гафуров",
    "Азимов",
    "Давлатов",
]

DEPARTMENT_NAMES = [
    "Производство",
    "Логистика",
    "Контроль качества",
    "Охрана труда",
    "Кадры",
    "ИТ поддержка",
]

POSITIONS_BY_DEPARTMENT = {
    "Производство": [
        "Оператор линии",
        "Старший мастер смены",
        "Инженер производства",
    ],
    "Логистика": [
        "Координатор поставок",
        "Специалист склада",
        "Логист-аналитик",
    ],
    "Контроль качества": [
        "Инспектор качества",
        "Инженер ОТК",
        "Аудитор качества",
    ],
    "Охрана труда": [
        "Инженер по охране труда",
        "Специалист по промышленной безопасности",
        "Инспектор по технике безопасности",
    ],
    "Кадры": [
        "HR специалист",
        "Рекрутер",
        "HR бизнес-партнер",
    ],
    "ИТ поддержка": [
        "Системный администратор",
        "Специалист технической поддержки",
        "Инженер ИТ сервисов",
    ],
}

COURSE_DATA = [
    {
        "title": "Вводный курс по технике безопасности",
        "description": "Базовые требования безопасности для сотрудников предприятия.",
        "passing_score": 70,
        "questions": [
            (
                "Что необходимо сделать перед началом смены?",
                "Начать работу сразу",
                "Проверить СИЗ и рабочее место",
                "Передать задачи коллеге",
                "Отключить освещение",
                QuestionOption.B,
            ),
            (
                "Как действовать при обнаружении опасной ситуации?",
                "Игнорировать и продолжать работу",
                "Сообщить мастеру и остановить участок при необходимости",
                "Подождать конца смены",
                "Снять предупреждающие знаки",
                QuestionOption.B,
            ),
            (
                "Где фиксируются инциденты?",
                "В личных заметках",
                "В журнале происшествий",
                "В мессенджере",
                "Устно на планерке",
                QuestionOption.B,
            ),
        ],
    },
    {
        "title": "Противопожарный минимум",
        "description": "Порядок действий при пожаре и профилактика возгораний.",
        "passing_score": 75,
        "questions": [
            (
                "Первое действие при обнаружении дыма?",
                "Открыть окна",
                "Сообщить по установленному каналу оповещения",
                "Продолжить работу",
                "Покинуть место без уведомления",
                QuestionOption.B,
            ),
            (
                "Для чего нужен огнетушитель ОП?",
                "Для электрических щитов под напряжением",
                "Для тушения твердых и некоторых жидких горючих материалов",
                "Для хранения воды",
                "Для уборки пыли",
                QuestionOption.B,
            ),
            (
                "Как часто проводится проверка пожарных выходов?",
                "По желанию",
                "По регламенту и графику предприятия",
                "Один раз в год",
                "Только после проверки",
                QuestionOption.B,
            ),
        ],
    },
    {
        "title": "Стандарты качества на производстве",
        "description": "Контроль качества и документирование отклонений.",
        "passing_score": 80,
        "questions": [
            (
                "Что делать при выявлении брака?",
                "Отправить дальше по потоку",
                "Зафиксировать отклонение и передать в ОТК",
                "Скрыть проблему",
                "Уничтожить без записи",
                QuestionOption.B,
            ),
            (
                "Зачем нужна прослеживаемость партии?",
                "Для отчетов без практической пользы",
                "Для быстрого анализа причин и корректирующих действий",
                "Для увеличения объема документов",
                "Только для архива",
                QuestionOption.B,
            ),
            (
                "Какая запись обязательна после проверки качества?",
                "Только подпись сотрудника",
                "Дата, результат и ответственный",
                "Номер телефона проверяющего",
                "Фото рабочего места",
                QuestionOption.B,
            ),
        ],
    },
    {
        "title": "Цифровая отчетность и документооборот",
        "description": "Правила ведения электронных документов и отчетов.",
        "passing_score": 70,
        "questions": [
            (
                "Где хранятся рабочие регламенты?",
                "На личном компьютере",
                "В корпоративной системе документов",
                "В личном телефоне",
                "Только в печатной папке",
                QuestionOption.B,
            ),
            (
                "Какой принцип при заполнении отчета обязателен?",
                "Заполнять как удобно",
                "Точность данных и соблюдение шаблона",
                "Оставлять пустые поля",
                "Не указывать ответственного",
                QuestionOption.B,
            ),
            (
                "Что делать при ошибке в отправленном отчете?",
                "Удалить запись без уведомления",
                "Создать корректировку по регламенту",
                "Оставить как есть",
                "Отправить в чат",
                QuestionOption.B,
            ),
        ],
    },
]


def build_tajik_names(rng: random.Random, count: int) -> list[str]:
    all_names = [f"{first} {last}" for first, last in product(FIRST_NAMES, LAST_NAMES)]
    mandatory = ["Муниса Саидова", "Фируз Рахмонов", "Далер Каримов"]
    available = [name for name in all_names if name not in mandatory]
    return mandatory + rng.sample(available, count - len(mandatory))


def seed() -> None:
    rng = random.Random(20260310)

    with SessionLocal() as session:
        existing = session.scalar(select(User.id).where(User.username == "admin"))
        if existing is not None:
            print("Seed skipped: data already exists")
            return

        departments = [Department(name=name) for name in DEPARTMENT_NAMES]
        session.add_all(departments)
        session.flush()
        department_by_name = {department.name: department for department in departments}

        names = build_tajik_names(rng, count=30)
        today = date.today()
        employees: list[Employee] = []

        for index, full_name in enumerate(names):
            if index == 0:
                department = department_by_name["Кадры"]
                position = "HR специалист"
            elif index == 1:
                department = department_by_name["Производство"]
                position = "Оператор линии"
            elif index == 2:
                department = department_by_name["ИТ поддержка"]
                position = "Системный администратор"
            else:
                department = rng.choice(departments)
                position = rng.choice(POSITIONS_BY_DEPARTMENT[department.name])

            employee = Employee(
                full_name=full_name,
                position=position,
                department_id=department.id,
                hire_date=today - timedelta(days=rng.randint(90, 3200)),
                status="active" if rng.random() < 0.9 else "inactive",
            )
            employees.append(employee)

        session.add_all(employees)
        session.flush()

        hr_employee = employees[0]
        sample_employee = employees[1]

        admin = User(
            username="admin",
            password_hash=hash_password("admin123"),
            role=UserRole.ADMIN,
            employee_id=None,
        )
        hr_user = User(
            username="munisa_hr",
            password_hash=hash_password("hr123"),
            role=UserRole.HR,
            employee_id=hr_employee.id,
        )
        employee_user = User(
            username="firuz_emp",
            password_hash=hash_password("employee123"),
            role=UserRole.EMPLOYEE,
            employee_id=sample_employee.id,
        )
        session.add_all([admin, hr_user, employee_user])
        session.flush()

        courses: list[Course] = []
        tests_by_course_id: dict[int, Test] = {}

        for course_data in COURSE_DATA:
            course = Course(
                title=course_data["title"],
                description=course_data["description"],
            )
            session.add(course)
            session.flush()
            courses.append(course)

            test = Test(
                course_id=course.id,
                title=f"Тест: {course_data['title']}",
                passing_score=course_data["passing_score"],
            )
            session.add(test)
            session.flush()
            tests_by_course_id[course.id] = test

            for question in course_data["questions"]:
                session.add(
                    Question(
                        test_id=test.id,
                        question_text=question[0],
                        option_a=question[1],
                        option_b=question[2],
                        option_c=question[3],
                        option_d=question[4],
                        correct_option=question[5],
                    )
                )

        now = datetime.now(timezone.utc)
        assignments: list[Assignment] = []

        for employee in employees:
            assigned_courses = rng.sample(courses, rng.randint(1, min(3, len(courses))))
            for course in assigned_courses:
                marker = rng.random()
                if marker < 0.55:
                    status = AssignmentStatus.COMPLETED
                elif marker < 0.8:
                    status = AssignmentStatus.IN_PROGRESS
                else:
                    status = AssignmentStatus.ASSIGNED

                assignments.append(
                    Assignment(
                        employee_id=employee.id,
                        course_id=course.id,
                        status=status,
                        assigned_at=now - timedelta(days=rng.randint(1, 150)),
                    )
                )

        session.add_all(assignments)
        session.flush()

        results: list[TestResult] = []

        for assignment in assignments:
            if assignment.status != AssignmentStatus.COMPLETED:
                continue

            test = tests_by_course_id[assignment.course_id]
            score = rng.randint(58, 100)
            completed_at = assignment.assigned_at + timedelta(days=rng.randint(1, 14))
            if completed_at > now:
                completed_at = now - timedelta(hours=rng.randint(1, 6))

            results.append(
                TestResult(
                    employee_id=assignment.employee_id,
                    test_id=test.id,
                    score=score,
                    passed=score >= test.passing_score,
                    completed_at=completed_at,
                )
            )

        session.add_all(results)

        session.commit()
        print(
            "Seed completed: random Tajik employees, users, courses, tests, assignments"
        )
        print(
            "Test credentials: admin/admin123, munisa_hr/hr123, firuz_emp/employee123"
        )


def main() -> None:
    seed()


if __name__ == "__main__":
    main()

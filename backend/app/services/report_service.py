from sqlalchemy import case, func, select
from sqlalchemy.orm import Session

from app.models.assignments import Assignment
from app.models.departments import Department
from app.models.employees import Employee
from app.models.enums import AssignmentStatus
from app.models.test_results import TestResult
from app.schemas.common import PaginatedResponse
from app.schemas.report import (
    DepartmentStatsItem,
    EmployeeProgressItem,
    SummaryReportResponse,
)


def get_summary_report(*, db: Session) -> SummaryReportResponse:
    total_employees = db.scalar(select(func.count(Employee.id))) or 0
    total_assignments = db.scalar(select(func.count(Assignment.id))) or 0
    completed_assignments = (
        db.scalar(
            select(func.count(Assignment.id)).where(
                Assignment.status == AssignmentStatus.COMPLETED
            )
        )
        or 0
    )
    average_score_raw = db.scalar(select(func.avg(TestResult.score)))

    completion_rate = (
        round((completed_assignments / total_assignments) * 100, 2)
        if total_assignments
        else 0.0
    )

    return SummaryReportResponse(
        total_employees=total_employees,
        total_assignments=total_assignments,
        completed_assignments=completed_assignments,
        completion_rate=completion_rate,
        average_score=round(float(average_score_raw), 1) if average_score_raw else 0.0,
    )


def get_employees_progress_report(
    *,
    db: Session,
    page: int,
    page_size: int,
    department_id: int | None,
    search: str | None,
) -> PaginatedResponse[EmployeeProgressItem]:
    assignment_stats_subquery = (
        select(
            Assignment.employee_id.label("employee_id"),
            func.count(Assignment.id).label("assigned_courses"),
            func.count(
                case((Assignment.status == AssignmentStatus.COMPLETED, 1))
            ).label("completed_courses"),
        )
        .group_by(Assignment.employee_id)
        .subquery()
    )

    scores_subquery = (
        select(
            TestResult.employee_id.label("employee_id"),
            func.avg(TestResult.score).label("average_score"),
        )
        .group_by(TestResult.employee_id)
        .subquery()
    )

    filters = []
    if department_id is not None:
        filters.append(Employee.department_id == department_id)
    if search:
        filters.append(Employee.full_name.ilike(f"%{search.strip()}%"))

    total_stmt = select(func.count(Employee.id)).join(
        Department, Department.id == Employee.department_id
    )
    if filters:
        total_stmt = total_stmt.where(*filters)
    total = db.scalar(total_stmt) or 0

    stmt = (
        select(
            Employee.id,
            Employee.full_name,
            Department.name,
            func.coalesce(assignment_stats_subquery.c.assigned_courses, 0),
            func.coalesce(assignment_stats_subquery.c.completed_courses, 0),
            func.coalesce(scores_subquery.c.average_score, 0.0),
        )
        .join(Department, Department.id == Employee.department_id)
        .outerjoin(
            assignment_stats_subquery,
            assignment_stats_subquery.c.employee_id == Employee.id,
        )
        .outerjoin(scores_subquery, scores_subquery.c.employee_id == Employee.id)
        .order_by(Employee.id)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    if filters:
        stmt = stmt.where(*filters)

    rows = db.execute(stmt).all()

    items = []
    for row in rows:
        assigned_courses = int(row[3] or 0)
        completed_courses = int(row[4] or 0)
        completion_rate = (
            round((completed_courses / assigned_courses) * 100, 2)
            if assigned_courses
            else 0.0
        )

        items.append(
            EmployeeProgressItem(
                employee_id=int(row[0]),
                full_name=str(row[1]),
                department_name=str(row[2]),
                assigned_courses=assigned_courses,
                completed_courses=completed_courses,
                completion_rate=completion_rate,
                average_score=round(float(row[5] or 0.0), 1),
            )
        )

    return PaginatedResponse[EmployeeProgressItem](
        items=items,
        page=page,
        page_size=page_size,
        total=total,
    )


def get_department_stats_report(*, db: Session) -> list[DepartmentStatsItem]:
    employees_subquery = (
        select(
            Employee.department_id.label("department_id"),
            func.count(Employee.id).label("employees_total"),
        )
        .group_by(Employee.department_id)
        .subquery()
    )

    assignments_subquery = (
        select(
            Employee.department_id.label("department_id"),
            func.count(Assignment.id).label("assignments_total"),
            func.count(
                case((Assignment.status == AssignmentStatus.COMPLETED, 1))
            ).label("completed_total"),
        )
        .join(Assignment, Assignment.employee_id == Employee.id)
        .group_by(Employee.department_id)
        .subquery()
    )

    score_subquery = (
        select(
            Employee.department_id.label("department_id"),
            func.avg(TestResult.score).label("average_score"),
        )
        .join(TestResult, TestResult.employee_id == Employee.id)
        .group_by(Employee.department_id)
        .subquery()
    )

    stmt = (
        select(
            Department.id,
            Department.name,
            func.coalesce(employees_subquery.c.employees_total, 0),
            func.coalesce(assignments_subquery.c.assignments_total, 0),
            func.coalesce(assignments_subquery.c.completed_total, 0),
            func.coalesce(score_subquery.c.average_score, 0.0),
        )
        .outerjoin(
            employees_subquery, employees_subquery.c.department_id == Department.id
        )
        .outerjoin(
            assignments_subquery,
            assignments_subquery.c.department_id == Department.id,
        )
        .outerjoin(score_subquery, score_subquery.c.department_id == Department.id)
        .order_by(Department.id)
    )

    rows = db.execute(stmt).all()

    items = []
    for row in rows:
        assignments_total = int(row[3] or 0)
        completed_total = int(row[4] or 0)
        completion_rate = (
            round((completed_total / assignments_total) * 100, 2)
            if assignments_total
            else 0.0
        )

        items.append(
            DepartmentStatsItem(
                department_id=int(row[0]),
                department_name=str(row[1]),
                employees_total=int(row[2] or 0),
                assignments_total=assignments_total,
                completed_total=completed_total,
                completion_rate=completion_rate,
                average_score=round(float(row[5] or 0.0), 1),
            )
        )

    return items

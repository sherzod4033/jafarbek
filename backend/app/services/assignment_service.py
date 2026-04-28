from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.core.exceptions import AppException
from app.models.assignments import Assignment
from app.models.courses import Course
from app.models.employees import Employee
from app.models.enums import AssignmentStatus
from app.schemas.assignment import (
    AssignmentCreateRequest,
    AssignmentListResponse,
    AssignmentResponse,
)


def _to_assignment_response(assignment: Assignment) -> AssignmentResponse:
    return AssignmentResponse(
        id=assignment.id,
        employee_id=assignment.employee_id,
        employee_name=assignment.employee.full_name,
        course_id=assignment.course_id,
        course_title=assignment.course.title,
        assigned_at=assignment.assigned_at,
        status=assignment.status,
    )


def _ensure_employee_exists(*, db: Session, employee_id: int) -> None:
    if db.get(Employee, employee_id) is None:
        raise AppException(
            status_code=404,
            code="NOT_FOUND",
            message="Employee not found",
        )


def _ensure_course_exists(*, db: Session, course_id: int) -> None:
    if db.get(Course, course_id) is None:
        raise AppException(
            status_code=404, code="NOT_FOUND", message="Course not found"
        )


def create_assignment(
    *, db: Session, payload: AssignmentCreateRequest
) -> AssignmentResponse:
    _ensure_employee_exists(db=db, employee_id=payload.employee_id)
    _ensure_course_exists(db=db, course_id=payload.course_id)

    existing = db.scalar(
        select(Assignment.id).where(
            Assignment.employee_id == payload.employee_id,
            Assignment.course_id == payload.course_id,
        )
    )
    if existing is not None:
        raise AppException(
            status_code=409,
            code="CONFLICT",
            message="Assignment already exists",
        )

    assignment = Assignment(
        employee_id=payload.employee_id, course_id=payload.course_id
    )
    db.add(assignment)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise AppException(
            status_code=409,
            code="CONFLICT",
            message="Assignment already exists",
        ) from None

    assignment = db.scalar(
        select(Assignment)
        .where(Assignment.id == assignment.id)
        .options(joinedload(Assignment.employee), joinedload(Assignment.course))
    )
    return _to_assignment_response(assignment)


def list_assignments(
    *,
    db: Session,
    page: int,
    page_size: int,
    employee_id: int | None,
    course_id: int | None,
    status: AssignmentStatus | None,
) -> AssignmentListResponse:
    filters = []
    if employee_id is not None:
        filters.append(Assignment.employee_id == employee_id)
    if course_id is not None:
        filters.append(Assignment.course_id == course_id)
    if status:
        filters.append(Assignment.status == status)

    total_stmt = select(func.count(Assignment.id))
    if filters:
        total_stmt = total_stmt.where(*filters)
    total = db.scalar(total_stmt) or 0

    stmt = (
        select(Assignment)
        .options(joinedload(Assignment.employee), joinedload(Assignment.course))
        .order_by(Assignment.id)
    )
    if filters:
        stmt = stmt.where(*filters)
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)

    assignments = db.scalars(stmt).all()
    return AssignmentListResponse(
        items=[_to_assignment_response(item) for item in assignments],
        page=page,
        page_size=page_size,
        total=total,
    )


def list_employee_assignments(
    *, db: Session, employee_id: int, page: int, page_size: int
) -> AssignmentListResponse:
    _ensure_employee_exists(db=db, employee_id=employee_id)

    return list_assignments(
        db=db,
        page=page,
        page_size=page_size,
        employee_id=employee_id,
        course_id=None,
        status=None,
    )

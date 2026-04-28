from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.exceptions import AppException
from app.models.courses import Course
from app.schemas.course import CourseCreateRequest, CourseListResponse, CourseResponse


def _to_course_response(course: Course) -> CourseResponse:
    return CourseResponse(
        id=course.id,
        title=course.title,
        description=course.description,
        created_at=course.created_at,
    )


def list_courses(
    *, db: Session, page: int, page_size: int, search: str | None
) -> CourseListResponse:
    filters = []
    if search:
        pattern = f"%{search}%"
        filters.append(
            or_(Course.title.ilike(pattern), Course.description.ilike(pattern))
        )

    total_stmt = select(func.count(Course.id))
    if filters:
        total_stmt = total_stmt.where(*filters)
    total = db.scalar(total_stmt) or 0

    stmt = select(Course).order_by(Course.id)
    if filters:
        stmt = stmt.where(*filters)
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)

    courses = db.scalars(stmt).all()
    return CourseListResponse(
        items=[_to_course_response(course) for course in courses],
        page=page,
        page_size=page_size,
        total=total,
    )


def create_course(*, db: Session, payload: CourseCreateRequest) -> CourseResponse:
    course = Course(title=payload.title, description=payload.description)
    db.add(course)
    db.commit()
    db.refresh(course)
    return _to_course_response(course)


def get_course_by_id(*, db: Session, course_id: int) -> CourseResponse:
    course = db.get(Course, course_id)
    if course is None:
        raise AppException(
            status_code=404, code="NOT_FOUND", message="Course not found"
        )
    return _to_course_response(course)

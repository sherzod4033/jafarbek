from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_hr_admin
from app.database.session import get_db
from app.models.users import User
from app.schemas.common import ErrorResponse
from app.schemas.course import CourseCreateRequest, CourseListResponse, CourseResponse
from app.services.course_service import create_course, get_course_by_id, list_courses

router = APIRouter(prefix="/courses", tags=["courses"])


@router.get(
    "",
    response_model=CourseListResponse,
    responses={401: {"model": ErrorResponse}},
)
def get_courses(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> CourseListResponse:
    return list_courses(db=db, page=page, page_size=page_size, search=search)


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=CourseResponse,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
def create_course_endpoint(
    payload: CourseCreateRequest,
    db: Session = Depends(get_db),
    _: User = Depends(require_hr_admin),
) -> CourseResponse:
    return create_course(db=db, payload=payload)


@router.get(
    "/{course_id}",
    response_model=CourseResponse,
    responses={401: {"model": ErrorResponse}, 404: {"model": ErrorResponse}},
)
def get_course_by_id_endpoint(
    course_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> CourseResponse:
    return get_course_by_id(db=db, course_id=course_id)

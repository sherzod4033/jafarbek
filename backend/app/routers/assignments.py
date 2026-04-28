from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_hr_admin
from app.core.exceptions import AppException
from app.database.session import get_db
from app.models.enums import AssignmentStatus, UserRole
from app.models.users import User
from app.schemas.assignment import (
    AssignmentCreateRequest,
    AssignmentListResponse,
    AssignmentResponse,
)
from app.schemas.common import ErrorResponse
from app.services.assignment_service import (
    create_assignment,
    list_assignments,
    list_employee_assignments,
)

router = APIRouter(tags=["assignments"])


@router.post(
    "/assignments",
    status_code=status.HTTP_201_CREATED,
    response_model=AssignmentResponse,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        404: {"model": ErrorResponse},
        409: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
def create_assignment_endpoint(
    payload: AssignmentCreateRequest,
    db: Session = Depends(get_db),
    _: User = Depends(require_hr_admin),
) -> AssignmentResponse:
    return create_assignment(db=db, payload=payload)


@router.get(
    "/assignments",
    response_model=AssignmentListResponse,
    responses={401: {"model": ErrorResponse}, 403: {"model": ErrorResponse}},
)
def get_assignments(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    employee_id: int | None = Query(default=None),
    course_id: int | None = Query(default=None),
    status_filter: AssignmentStatus | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
    _: User = Depends(require_hr_admin),
) -> AssignmentListResponse:
    return list_assignments(
        db=db,
        page=page,
        page_size=page_size,
        employee_id=employee_id,
        course_id=course_id,
        status=status_filter,
    )


@router.get(
    "/employees/{employee_id}/assignments",
    response_model=AssignmentListResponse,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        404: {"model": ErrorResponse},
    },
)
def get_employee_assignments_endpoint(
    employee_id: int,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AssignmentListResponse:
    if (
        current_user.role == UserRole.EMPLOYEE
        and current_user.employee_id != employee_id
    ):
        raise AppException(
            status_code=403,
            code="FORBIDDEN",
            message="Insufficient permissions",
        )

    return list_employee_assignments(
        db=db,
        employee_id=employee_id,
        page=page,
        page_size=page_size,
    )

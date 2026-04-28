from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_hr_admin
from app.core.exceptions import AppException
from app.database.session import get_db
from app.models.enums import UserRole
from app.models.users import User
from app.schemas.common import ErrorResponse
from app.schemas.employee import (
    EmployeeAccountUpsertRequest,
    EmployeeCreateRequest,
    EmployeeDetailResponse,
    EmployeeListResponse,
    EmployeeResponse,
    EmployeeStatus,
    EmployeeUpdateRequest,
)
from app.services.employee_service import (
    create_employee,
    delete_employee,
    get_employee_detail,
    get_employee_by_id,
    list_employees,
    update_employee,
    upsert_employee_account,
)

router = APIRouter(prefix="/employees", tags=["employees"])


@router.get(
    "",
    response_model=EmployeeListResponse,
    responses={401: {"model": ErrorResponse}, 403: {"model": ErrorResponse}},
)
def get_employees(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    department_id: int | None = Query(default=None),
    status_filter: EmployeeStatus | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(require_hr_admin),
) -> EmployeeListResponse:
    return list_employees(
        db=db,
        page=page,
        page_size=page_size,
        department_id=department_id,
        status=status_filter,
        search=search,
    )


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=EmployeeResponse,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        404: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
def create_employee_endpoint(
    payload: EmployeeCreateRequest,
    db: Session = Depends(get_db),
    _: User = Depends(require_hr_admin),
) -> EmployeeResponse:
    return create_employee(db=db, payload=payload)


@router.get(
    "/{employee_id}",
    response_model=EmployeeResponse,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        404: {"model": ErrorResponse},
    },
)
def get_employee_by_id_endpoint(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> EmployeeResponse:
    if (
        current_user.role == UserRole.EMPLOYEE
        and current_user.employee_id != employee_id
    ):
        raise AppException(
            status_code=403,
            code="FORBIDDEN",
            message="Insufficient permissions",
        )

    return get_employee_by_id(db=db, employee_id=employee_id)


@router.get(
    "/{employee_id}/card",
    response_model=EmployeeDetailResponse,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        404: {"model": ErrorResponse},
    },
)
def get_employee_card_endpoint(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> EmployeeDetailResponse:
    if (
        current_user.role == UserRole.EMPLOYEE
        and current_user.employee_id != employee_id
    ):
        raise AppException(
            status_code=403,
            code="FORBIDDEN",
            message="Insufficient permissions",
        )

    return get_employee_detail(db=db, employee_id=employee_id)


@router.put(
    "/{employee_id}",
    response_model=EmployeeResponse,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        404: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
def update_employee_endpoint(
    employee_id: int,
    payload: EmployeeUpdateRequest,
    db: Session = Depends(get_db),
    _: User = Depends(require_hr_admin),
) -> EmployeeResponse:
    return update_employee(db=db, employee_id=employee_id, payload=payload)


@router.post(
    "/{employee_id}/account",
    response_model=EmployeeDetailResponse,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        404: {"model": ErrorResponse},
        409: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
def upsert_employee_account_endpoint(
    employee_id: int,
    payload: EmployeeAccountUpsertRequest,
    db: Session = Depends(get_db),
    _: User = Depends(require_hr_admin),
) -> EmployeeDetailResponse:
    return upsert_employee_account(db=db, employee_id=employee_id, payload=payload)


@router.delete(
    "/{employee_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        404: {"model": ErrorResponse},
    },
)
def delete_employee_endpoint(
    employee_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_hr_admin),
) -> Response:
    delete_employee(db=db, employee_id=employee_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)

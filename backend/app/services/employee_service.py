from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.core.exceptions import AppException
from app.core.security import hash_password
from app.models.departments import Department
from app.models.employees import Employee
from app.models.enums import UserRole
from app.models.users import User
from app.schemas.employee import (
    EmployeeAccountResponse,
    EmployeeAccountUpsertRequest,
    EmployeeCreateRequest,
    EmployeeDetailResponse,
    EmployeeListResponse,
    EmployeeResponse,
    EmployeeStatus,
    EmployeeUpdateRequest,
)


def _to_employee_response(employee: Employee) -> EmployeeResponse:
    return EmployeeResponse(
        id=employee.id,
        full_name=employee.full_name,
        position=employee.position,
        department_id=employee.department_id,
        department_name=employee.department.name,
        hire_date=employee.hire_date,
        status=employee.status,
    )


def _to_employee_detail_response(employee: Employee) -> EmployeeDetailResponse:
    account = employee.user
    return EmployeeDetailResponse(
        id=employee.id,
        full_name=employee.full_name,
        position=employee.position,
        department_id=employee.department_id,
        department_name=employee.department.name,
        hire_date=employee.hire_date,
        status=employee.status,
        account=(
            EmployeeAccountResponse(
                id=account.id,
                username=account.username,
                role=account.role.value,
            )
            if account is not None
            else None
        ),
    )


def _get_department_or_404(*, db: Session, department_id: int) -> Department:
    department = db.get(Department, department_id)
    if department is None:
        raise AppException(
            status_code=404,
            code="NOT_FOUND",
            message="Department not found",
        )
    return department


def _get_employee_with_relations_or_404(*, db: Session, employee_id: int) -> Employee:
    employee = db.scalar(
        select(Employee)
        .where(Employee.id == employee_id)
        .options(joinedload(Employee.department), joinedload(Employee.user))
    )
    if employee is None:
        raise AppException(
            status_code=404, code="NOT_FOUND", message="Employee not found"
        )
    return employee


def _ensure_username_available(
    *, db: Session, username: str, ignored_user_id: int | None = None
) -> None:
    existing_user = db.scalar(select(User).where(User.username == username))
    if existing_user is None:
        return
    if ignored_user_id is not None and existing_user.id == ignored_user_id:
        return
    raise AppException(
        status_code=409,
        code="CONFLICT",
        message="Username already exists",
        details=[{"field": "username", "issue": "Username is already taken"}],
    )


def list_employees(
    *,
    db: Session,
    page: int,
    page_size: int,
    department_id: int | None,
    status: EmployeeStatus | None,
    search: str | None,
) -> EmployeeListResponse:
    filters = []
    if department_id is not None:
        filters.append(Employee.department_id == department_id)
    if status:
        filters.append(Employee.status == status)
    if search:
        pattern = f"%{search}%"
        filters.append(
            or_(Employee.full_name.ilike(pattern), Employee.position.ilike(pattern))
        )

    total_stmt = select(func.count(Employee.id))
    if filters:
        total_stmt = total_stmt.where(*filters)
    total = db.scalar(total_stmt) or 0

    stmt = (
        select(Employee).options(joinedload(Employee.department)).order_by(Employee.id)
    )
    if filters:
        stmt = stmt.where(*filters)
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)

    items = db.scalars(stmt).all()
    return EmployeeListResponse(
        items=[_to_employee_response(item) for item in items],
        page=page,
        page_size=page_size,
        total=total,
    )


def create_employee(*, db: Session, payload: EmployeeCreateRequest) -> EmployeeResponse:
    _get_department_or_404(db=db, department_id=payload.department_id)

    employee = Employee(
        full_name=payload.full_name,
        position=payload.position,
        department_id=payload.department_id,
        hire_date=payload.hire_date,
        status=payload.status,
    )
    db.add(employee)
    db.commit()
    db.refresh(employee)

    employee = db.scalar(
        select(Employee)
        .where(Employee.id == employee.id)
        .options(joinedload(Employee.department))
    )
    return _to_employee_response(employee)


def get_employee_by_id(*, db: Session, employee_id: int) -> EmployeeResponse:
    employee = _get_employee_with_relations_or_404(db=db, employee_id=employee_id)
    return _to_employee_response(employee)


def get_employee_detail(*, db: Session, employee_id: int) -> EmployeeDetailResponse:
    employee = _get_employee_with_relations_or_404(db=db, employee_id=employee_id)
    return _to_employee_detail_response(employee)


def update_employee(
    *, db: Session, employee_id: int, payload: EmployeeUpdateRequest
) -> EmployeeResponse:
    employee = db.get(Employee, employee_id)
    if employee is None:
        raise AppException(
            status_code=404, code="NOT_FOUND", message="Employee not found"
        )

    _get_department_or_404(db=db, department_id=payload.department_id)

    employee.full_name = payload.full_name
    employee.position = payload.position
    employee.department_id = payload.department_id
    employee.hire_date = payload.hire_date
    employee.status = payload.status

    db.commit()

    employee = db.scalar(
        select(Employee)
        .where(Employee.id == employee.id)
        .options(joinedload(Employee.department))
    )
    return _to_employee_response(employee)


def delete_employee(*, db: Session, employee_id: int) -> None:
    employee = db.get(Employee, employee_id)
    if employee is None:
        raise AppException(
            status_code=404, code="NOT_FOUND", message="Employee not found"
        )

    db.delete(employee)
    db.commit()


def upsert_employee_account(
    *, db: Session, employee_id: int, payload: EmployeeAccountUpsertRequest
) -> EmployeeDetailResponse:
    employee = _get_employee_with_relations_or_404(db=db, employee_id=employee_id)
    existing_account = employee.user

    _ensure_username_available(
        db=db,
        username=payload.username,
        ignored_user_id=existing_account.id if existing_account is not None else None,
    )

    if existing_account is None:
        db.add(
            User(
                username=payload.username,
                password_hash=hash_password(payload.password),
                role=UserRole.EMPLOYEE,
                employee_id=employee.id,
            )
        )
    else:
        existing_account.username = payload.username
        existing_account.password_hash = hash_password(payload.password)

    db.commit()

    employee = _get_employee_with_relations_or_404(db=db, employee_id=employee_id)
    return _to_employee_detail_response(employee)

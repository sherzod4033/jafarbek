from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.deps import require_hr_admin
from app.database.session import get_db
from app.models.users import User
from app.schemas.common import ErrorResponse, PaginatedResponse
from app.schemas.report import (
    DepartmentStatsItem,
    EmployeeProgressItem,
    SummaryReportResponse,
)
from app.services.report_service import (
    get_department_stats_report,
    get_employees_progress_report,
    get_summary_report,
)

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get(
    "/summary",
    response_model=SummaryReportResponse,
    responses={401: {"model": ErrorResponse}, 403: {"model": ErrorResponse}},
)
def get_summary(
    db: Session = Depends(get_db),
    _: User = Depends(require_hr_admin),
) -> SummaryReportResponse:
    return get_summary_report(db=db)


@router.get(
    "/employees-progress",
    response_model=PaginatedResponse[EmployeeProgressItem],
    responses={401: {"model": ErrorResponse}, 403: {"model": ErrorResponse}},
)
def get_employees_progress(
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
    department_id: int | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(require_hr_admin),
) -> PaginatedResponse[EmployeeProgressItem]:
    return get_employees_progress_report(
        db=db,
        page=page,
        page_size=page_size,
        department_id=department_id,
        search=search,
    )


@router.get(
    "/department-stats",
    response_model=list[DepartmentStatsItem],
    responses={401: {"model": ErrorResponse}, 403: {"model": ErrorResponse}},
)
def get_department_stats(
    db: Session = Depends(get_db),
    _: User = Depends(require_hr_admin),
) -> list[DepartmentStatsItem]:
    return get_department_stats_report(db=db)

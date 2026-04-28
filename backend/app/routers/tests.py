from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_roles
from app.database.session import get_db
from app.models.enums import UserRole
from app.models.users import User
from app.schemas.common import ErrorResponse
from app.schemas.test import TestResponse, TestSubmitRequest, TestSubmitResponse
from app.services.test_service import get_test, submit_test

router = APIRouter(prefix="/tests", tags=["tests"])


@router.get(
    "/{id}",
    response_model=TestResponse,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        404: {"model": ErrorResponse},
    },
)
def get_test_by_id(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TestResponse:
    return get_test(db=db, test_id=id, current_user=current_user)


@router.post(
    "/{id}/submit",
    response_model=TestSubmitResponse,
    responses={
        401: {"model": ErrorResponse},
        403: {"model": ErrorResponse},
        404: {"model": ErrorResponse},
        409: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
def submit_test_answers(
    id: int,
    payload: TestSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.EMPLOYEE)),
) -> TestSubmitResponse:
    return submit_test(db=db, test_id=id, payload=payload, current_user=current_user)

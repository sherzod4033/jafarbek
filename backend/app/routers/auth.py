from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database.session import get_db
from app.models.users import User
from app.schemas.auth import LoginRequest, LoginResponse, MeResponse
from app.schemas.common import ErrorResponse
from app.services.auth_service import login

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/login",
    response_model=LoginResponse,
    responses={401: {"model": ErrorResponse}, 422: {"model": ErrorResponse}},
)
def login_user(payload: LoginRequest, db: Session = Depends(get_db)) -> LoginResponse:
    return login(db=db, username=payload.username, password=payload.password)


@router.get("/me", response_model=MeResponse, responses={401: {"model": ErrorResponse}})
def get_me(current_user: User = Depends(get_current_user)) -> MeResponse:
    return MeResponse(
        id=current_user.id,
        username=current_user.username,
        role=current_user.role,
        employee_id=current_user.employee_id,
    )

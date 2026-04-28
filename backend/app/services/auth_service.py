from datetime import timedelta

import jwt
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.exceptions import AppException
from app.core.security import create_access_token, decode_access_token, verify_password
from app.models.users import User
from app.schemas.auth import LoginResponse, UserAuthInfo


def login(*, db: Session, username: str, password: str) -> LoginResponse:
    user = db.scalar(select(User).where(User.username == username))
    if user is None or not verify_password(password, user.password_hash):
        raise AppException(
            status_code=401,
            code="UNAUTHORIZED",
            message="Invalid username or password",
        )

    settings = get_settings()
    expires_delta = timedelta(minutes=settings.access_token_expire_minutes)
    token = create_access_token(
        user_id=user.id,
        role=user.role.value,
        expires_delta=expires_delta,
    )

    return LoginResponse(
        access_token=token,
        token_type="bearer",
        expires_in=int(expires_delta.total_seconds()),
        user=UserAuthInfo.model_validate(user),
    )


def get_current_user(*, db: Session, token: str) -> User:
    try:
        payload = decode_access_token(token)
    except jwt.PyJWTError:
        raise AppException(
            status_code=401,
            code="UNAUTHORIZED",
            message="Invalid or expired token",
        ) from None

    sub = payload.get("sub")
    if sub is None:
        raise AppException(
            status_code=401,
            code="UNAUTHORIZED",
            message="Invalid token payload",
        )

    try:
        user_id = int(sub)
    except (TypeError, ValueError):
        raise AppException(
            status_code=401,
            code="UNAUTHORIZED",
            message="Invalid token payload",
        ) from None

    user = db.get(User, user_id)
    if user is None:
        raise AppException(
            status_code=401,
            code="UNAUTHORIZED",
            message="User not found for token",
        )

    token_role = payload.get("role")
    if token_role and token_role != user.role.value:
        raise AppException(
            status_code=401,
            code="UNAUTHORIZED",
            message="Token role is invalid",
        )

    return user

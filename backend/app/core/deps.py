from collections.abc import Callable

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.exceptions import AppException
from app.database.session import get_db
from app.models.enums import UserRole
from app.models.users import User
from app.services.auth_service import get_current_user as get_current_user_from_token


auth_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(auth_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise AppException(
            status_code=401,
            code="UNAUTHORIZED",
            message="Authentication credentials are missing or invalid",
        )
    return get_current_user_from_token(db=db, token=credentials.credentials)


def require_roles(*roles: UserRole) -> Callable[[User], User]:
    allowed = {role.value for role in roles}

    def checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role.value not in allowed:
            raise AppException(
                status_code=403,
                code="FORBIDDEN",
                message="Insufficient permissions",
            )
        return current_user

    return checker


require_hr_admin = require_roles(UserRole.HR, UserRole.ADMIN)

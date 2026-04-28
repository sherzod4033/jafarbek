from __future__ import annotations

from datetime import datetime, timezone
from http import HTTPStatus
from typing import Any
from uuid import uuid4

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.schemas.common import ErrorDetail, ErrorResponse


class AppException(Exception):
    def __init__(
        self,
        *,
        status_code: int,
        code: str,
        message: str,
        details: list[dict[str, str]] | None = None,
    ) -> None:
        self.status_code = status_code
        self.code = code
        self.message = message
        self.details = details
        super().__init__(message)


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _request_id(request: Request) -> str:
    return request.headers.get("x-request-id", str(uuid4()))


def build_error_response(
    *,
    request: Request,
    status_code: int,
    code: str,
    message: str,
    details: list[dict[str, str]] | None = None,
) -> JSONResponse:
    error_obj: dict[str, Any] = {
        "code": code,
        "message": message,
        "request_id": _request_id(request),
        "timestamp": _utc_now_iso(),
    }
    payload: dict[str, Any] = {"error": error_obj}
    if details:
        error_obj["details"] = [ErrorDetail(**item).model_dump() for item in details]

    error_response = ErrorResponse.model_validate(payload)
    return JSONResponse(
        status_code=status_code,
        content=error_response.model_dump(exclude_none=True),
    )


def _map_http_status_to_code(status_code: int) -> str:
    if status_code == HTTPStatus.UNAUTHORIZED:
        return "UNAUTHORIZED"
    if status_code == HTTPStatus.FORBIDDEN:
        return "FORBIDDEN"
    if status_code == HTTPStatus.NOT_FOUND:
        return "NOT_FOUND"
    return "INTERNAL_ERROR"


def install_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppException)
    async def handle_app_exception(request: Request, exc: AppException) -> JSONResponse:
        return build_error_response(
            request=request,
            status_code=exc.status_code,
            code=exc.code,
            message=exc.message,
            details=exc.details,
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        details = []
        for err in exc.errors():
            location = ".".join(str(v) for v in err.get("loc", []))
            details.append(
                {"field": location, "issue": err.get("msg", "Invalid value")}
            )

        return build_error_response(
            request=request,
            status_code=HTTPStatus.UNPROCESSABLE_ENTITY,
            code="VALIDATION_ERROR",
            message="Invalid request body",
            details=details,
        )

    @app.exception_handler(HTTPException)
    async def handle_http_exception(
        request: Request, exc: HTTPException
    ) -> JSONResponse:
        status_code = exc.status_code
        code = _map_http_status_to_code(status_code)
        message = str(exc.detail) if exc.detail else HTTPStatus(status_code).phrase
        return build_error_response(
            request=request,
            status_code=status_code,
            code=code,
            message=message,
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_exception(
        request: Request, exc: Exception
    ) -> JSONResponse:
        return build_error_response(
            request=request,
            status_code=HTTPStatus.INTERNAL_SERVER_ERROR,
            code="INTERNAL_ERROR",
            message="Internal server error",
        )

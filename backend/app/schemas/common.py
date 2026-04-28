from __future__ import annotations

from typing import Generic, Literal, TypeVar

from pydantic import BaseModel, Field


class ErrorDetail(BaseModel):
    field: str
    issue: str


class ErrorObject(BaseModel):
    code: str
    message: str
    details: list[ErrorDetail] | None = None
    request_id: str
    timestamp: str


class ErrorResponse(BaseModel):
    error: ErrorObject


class PaginationParams(BaseModel):
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)
    sort: str | None = None
    order: Literal["asc", "desc"] | None = None


TItem = TypeVar("TItem")


class PaginatedResponse(BaseModel, Generic[TItem]):
    items: list[TItem]
    page: int
    page_size: int
    total: int

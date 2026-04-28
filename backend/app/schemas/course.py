from datetime import datetime

from pydantic import BaseModel

from app.schemas.common import PaginatedResponse


class CourseCreateRequest(BaseModel):
    title: str
    description: str | None = None


class CourseResponse(BaseModel):
    id: int
    title: str
    description: str | None
    created_at: datetime


class CourseListResponse(PaginatedResponse[CourseResponse]):
    pass

from datetime import datetime

from pydantic import BaseModel

from app.models.enums import AssignmentStatus
from app.schemas.common import PaginatedResponse


class AssignmentCreateRequest(BaseModel):
    employee_id: int
    course_id: int


class AssignmentResponse(BaseModel):
    id: int
    employee_id: int
    employee_name: str
    course_id: int
    course_title: str
    assigned_at: datetime
    status: AssignmentStatus


class AssignmentListResponse(PaginatedResponse[AssignmentResponse]):
    pass

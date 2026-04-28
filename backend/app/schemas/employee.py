from datetime import date
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import PaginatedResponse


EmployeeStatus = Literal["active", "inactive"]


class EmployeeCreateRequest(BaseModel):
    full_name: str
    position: str
    department_id: int
    hire_date: date
    status: EmployeeStatus


class EmployeeUpdateRequest(BaseModel):
    full_name: str
    position: str
    department_id: int
    hire_date: date
    status: EmployeeStatus


class EmployeeResponse(BaseModel):
    id: int
    full_name: str
    position: str
    department_id: int
    department_name: str
    hire_date: date
    status: str


class EmployeeAccountResponse(BaseModel):
    id: int
    username: str
    role: str


class EmployeeDetailResponse(EmployeeResponse):
    account: EmployeeAccountResponse | None = None


class EmployeeAccountUpsertRequest(BaseModel):
    username: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=6, max_length=255)


class EmployeeListResponse(PaginatedResponse[EmployeeResponse]):
    pass

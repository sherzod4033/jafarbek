from pydantic import BaseModel


class SummaryReportResponse(BaseModel):
    total_employees: int
    total_assignments: int
    completed_assignments: int
    completion_rate: float
    average_score: float


class EmployeeProgressItem(BaseModel):
    employee_id: int
    full_name: str
    department_name: str
    assigned_courses: int
    completed_courses: int
    completion_rate: float
    average_score: float


class DepartmentStatsItem(BaseModel):
    department_id: int
    department_name: str
    employees_total: int
    assignments_total: int
    completed_total: int
    completion_rate: float
    average_score: float

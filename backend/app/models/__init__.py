from app.models.assignments import Assignment
from app.models.courses import Course
from app.models.departments import Department
from app.models.employees import Employee
from app.models.questions import Question
from app.models.test_results import TestResult
from app.models.tests import Test
from app.models.users import User

__all__ = [
    "User",
    "Department",
    "Employee",
    "Course",
    "Test",
    "Question",
    "Assignment",
    "TestResult",
]

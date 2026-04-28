from enum import Enum


class UserRole(str, Enum):
    HR = "hr"
    ADMIN = "admin"
    EMPLOYEE = "employee"


class AssignmentStatus(str, Enum):
    ASSIGNED = "assigned"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class QuestionOption(str, Enum):
    A = "a"
    B = "b"
    C = "c"
    D = "d"

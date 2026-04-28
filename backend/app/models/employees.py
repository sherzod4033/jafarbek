from datetime import date
from typing import TYPE_CHECKING

from sqlalchemy import Date, ForeignKey, String, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.assignments import Assignment
    from app.models.departments import Department
    from app.models.test_results import TestResult
    from app.models.users import User


class Employee(Base):
    __tablename__ = "employees"

    id: Mapped[int] = mapped_column(primary_key=True)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    position: Mapped[str] = mapped_column(String(255), nullable=False)
    department_id: Mapped[int] = mapped_column(
        ForeignKey(
            "departments.id",
            name="fk_employees_department_id_departments",
            ondelete="RESTRICT",
        ),
        nullable=False,
    )
    hire_date: Mapped[date] = mapped_column(Date, nullable=False)
    status: Mapped[str] = mapped_column(
        String(50), nullable=False, server_default=text("'active'")
    )

    user: Mapped["User | None"] = relationship(back_populates="employee", uselist=False)
    department: Mapped["Department"] = relationship(back_populates="employees")
    assignments: Mapped[list["Assignment"]] = relationship(
        back_populates="employee", cascade="all, delete-orphan"
    )
    test_results: Mapped[list["TestResult"]] = relationship(
        back_populates="employee", cascade="all, delete-orphan"
    )

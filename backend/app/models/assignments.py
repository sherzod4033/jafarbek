from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, Enum, ForeignKey, UniqueConstraint, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.enums import AssignmentStatus

if TYPE_CHECKING:
    from app.models.courses import Course
    from app.models.employees import Employee


class Assignment(Base):
    __tablename__ = "assignments"
    __table_args__ = (
        UniqueConstraint(
            "employee_id", "course_id", name="uq_assignments_employee_course"
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    employee_id: Mapped[int] = mapped_column(
        ForeignKey(
            "employees.id",
            name="fk_assignments_employee_id_employees",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    course_id: Mapped[int] = mapped_column(
        ForeignKey(
            "courses.id", name="fk_assignments_course_id_courses", ondelete="CASCADE"
        ),
        nullable=False,
    )
    status: Mapped[AssignmentStatus] = mapped_column(
        Enum(
            AssignmentStatus,
            name="assignment_status",
            native_enum=True,
            values_callable=lambda enum_cls: [member.value for member in enum_cls],
        ),
        nullable=False,
        server_default=AssignmentStatus.ASSIGNED.value,
    )
    assigned_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=text("now()")
    )

    employee: Mapped["Employee"] = relationship(back_populates="assignments")
    course: Mapped["Course"] = relationship(back_populates="assignments")

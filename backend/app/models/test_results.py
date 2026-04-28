from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    SmallInteger,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.employees import Employee
    from app.models.tests import Test


class TestResult(Base):
    __tablename__ = "test_results"
    __table_args__ = (
        CheckConstraint("score >= 0 AND score <= 100", name="score_range"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    employee_id: Mapped[int] = mapped_column(
        ForeignKey(
            "employees.id",
            name="fk_test_results_employee_id_employees",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
    test_id: Mapped[int] = mapped_column(
        ForeignKey(
            "tests.id", name="fk_test_results_test_id_tests", ondelete="CASCADE"
        ),
        nullable=False,
    )
    score: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    passed: Mapped[bool] = mapped_column(Boolean, nullable=False)
    completed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=text("now()")
    )

    employee: Mapped["Employee"] = relationship(back_populates="test_results")
    test: Mapped["Test"] = relationship(back_populates="results")

from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, ForeignKey, SmallInteger, String, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.courses import Course
    from app.models.questions import Question
    from app.models.test_results import TestResult


class Test(Base):
    __tablename__ = "tests"
    __table_args__ = (
        CheckConstraint(
            "passing_score >= 0 AND passing_score <= 100", name="passing_score_range"
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    course_id: Mapped[int] = mapped_column(
        ForeignKey("courses.id", name="fk_tests_course_id_courses", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    passing_score: Mapped[int] = mapped_column(
        SmallInteger, nullable=False, server_default=text("70")
    )

    course: Mapped["Course"] = relationship(back_populates="test")
    questions: Mapped[list["Question"]] = relationship(
        back_populates="test", cascade="all, delete-orphan"
    )
    results: Mapped[list["TestResult"]] = relationship(
        back_populates="test", cascade="all, delete-orphan"
    )

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import AppException
from app.models.assignments import Assignment
from app.models.enums import AssignmentStatus, UserRole
from app.models.questions import Question
from app.models.test_results import TestResult
from app.models.tests import Test
from app.models.users import User
from app.schemas.test import (
    TestQuestion,
    TestResponse,
    TestSubmitRequest,
    TestSubmitResponse,
)


def get_test(*, db: Session, test_id: int, current_user: User) -> TestResponse:
    test = db.scalar(select(Test).where(Test.id == test_id))
    if test is None:
        raise AppException(status_code=404, code="NOT_FOUND", message="Test not found")

    if current_user.role == UserRole.EMPLOYEE:
        _ensure_employee_assignment_access(
            db=db,
            employee_id=current_user.employee_id,
            course_id=test.course_id,
        )

    questions = db.scalars(
        select(Question).where(Question.test_id == test.id).order_by(Question.id)
    ).all()

    return TestResponse(
        id=test.id,
        course_id=test.course_id,
        title=test.title,
        passing_score=test.passing_score,
        questions=[
            TestQuestion(
                id=question.id,
                question_text=question.question_text,
                option_a=question.option_a,
                option_b=question.option_b,
                option_c=question.option_c,
                option_d=question.option_d,
            )
            for question in questions
        ],
    )


def submit_test(
    *, db: Session, test_id: int, payload: TestSubmitRequest, current_user: User
) -> TestSubmitResponse:
    if current_user.role != UserRole.EMPLOYEE:
        raise AppException(
            status_code=403,
            code="FORBIDDEN",
            message="Only employees can submit tests",
        )

    employee_id = current_user.employee_id
    if employee_id is None:
        raise AppException(
            status_code=403,
            code="FORBIDDEN",
            message="Employee account is not linked",
        )

    test = db.scalar(select(Test).where(Test.id == test_id))
    if test is None:
        raise AppException(status_code=404, code="NOT_FOUND", message="Test not found")

    assignment = _get_employee_assignment(
        db=db, employee_id=employee_id, course_id=test.course_id
    )
    if assignment is None:
        raise AppException(
            status_code=403,
            code="FORBIDDEN",
            message="You do not have access to this test",
        )

    existing_result = db.scalar(
        select(TestResult).where(
            TestResult.employee_id == employee_id,
            TestResult.test_id == test.id,
        )
    )
    if existing_result is not None:
        raise AppException(
            status_code=409,
            code="CONFLICT",
            message="Test already completed",
        )

    questions = db.scalars(
        select(Question).where(Question.test_id == test.id).order_by(Question.id)
    ).all()
    question_map = {question.id: question for question in questions}

    answer_map: dict[int, str] = {}
    for answer in payload.answers:
        if answer.question_id in answer_map:
            raise AppException(
                status_code=422,
                code="VALIDATION_ERROR",
                message="Duplicate answers for the same question",
                details=[
                    {
                        "field": "answers.question_id",
                        "issue": "Question answer must be unique",
                    }
                ],
            )
        answer_map[answer.question_id] = answer.selected_option.value

    unknown_question_ids = [
        question_id for question_id in answer_map if question_id not in question_map
    ]
    if unknown_question_ids:
        raise AppException(
            status_code=422,
            code="VALIDATION_ERROR",
            message="Answers contain questions outside this test",
            details=[
                {
                    "field": "answers.question_id",
                    "issue": "Question does not belong to the requested test",
                }
            ],
        )

    total_questions = len(questions)
    correct_answers = 0
    for question in questions:
        selected_option = answer_map.get(question.id)
        if selected_option == question.correct_option.value:
            correct_answers += 1

    score = (
        int(round((correct_answers / total_questions) * 100)) if total_questions else 0
    )
    passed = score >= test.passing_score

    result = TestResult(
        employee_id=employee_id,
        test_id=test.id,
        score=score,
        passed=passed,
    )
    db.add(result)

    assignment.status = AssignmentStatus.COMPLETED

    db.commit()
    db.refresh(result)

    return TestSubmitResponse(
        test_id=test.id,
        employee_id=employee_id,
        score=result.score,
        passed=result.passed,
        completed_at=result.completed_at,
    )


def _ensure_employee_assignment_access(
    *, db: Session, employee_id: int | None, course_id: int
) -> None:
    if employee_id is None:
        raise AppException(
            status_code=403,
            code="FORBIDDEN",
            message="Employee account is not linked",
        )

    assignment = _get_employee_assignment(
        db=db, employee_id=employee_id, course_id=course_id
    )
    if assignment is None:
        raise AppException(
            status_code=403,
            code="FORBIDDEN",
            message="You do not have access to this test",
        )


def _get_employee_assignment(
    *, db: Session, employee_id: int, course_id: int
) -> Assignment | None:
    return db.scalar(
        select(Assignment).where(
            Assignment.employee_id == employee_id,
            Assignment.course_id == course_id,
        )
    )

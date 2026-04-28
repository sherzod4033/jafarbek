from datetime import datetime

from pydantic import BaseModel, Field

from app.models.enums import QuestionOption


class TestQuestion(BaseModel):
    id: int
    question_text: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str


class TestResponse(BaseModel):
    id: int
    course_id: int
    title: str
    passing_score: int
    questions: list[TestQuestion]


class TestSubmitAnswer(BaseModel):
    question_id: int
    selected_option: QuestionOption


class TestSubmitRequest(BaseModel):
    answers: list[TestSubmitAnswer] = Field(min_length=1)


class TestSubmitResponse(BaseModel):
    test_id: int
    employee_id: int
    score: int
    passed: bool
    completed_at: datetime

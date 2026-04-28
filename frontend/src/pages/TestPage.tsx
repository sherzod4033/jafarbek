import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { Loading } from '../components/common/Loading';
import { getErrorMessage } from '../components/common/apiError';
import { getTestById, submitTest } from '../services/testService';
import type { TestData, TestOption, TestSubmitResponse } from '../types/domain';

type AnswerMap = Record<number, TestOption>;

export function TestPage(): JSX.Element {
  const [searchParams] = useSearchParams();
  const testId = useMemo(() => {
    const raw = searchParams.get('id');
    if (!raw) {
      return null;
    }
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  }, [searchParams]);

  const [testData, setTestData] = useState<TestData | null>(null);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [result, setResult] = useState<TestSubmitResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTest = async (): Promise<void> => {
      if (testId === null) {
        return;
      }

      setIsLoading(true);
      setError(null);
      setResult(null);
      setAnswers({});

      try {
        const data = await getTestById(testId);
        setTestData(data);
      } catch (loadError: unknown) {
        setTestData(null);
        setError(getErrorMessage(loadError, 'Не удалось загрузить тест по id.'));
      } finally {
        setIsLoading(false);
      }
    };

    void loadTest();
  }, [testId]);

  const handleAnswerChange = (questionId: number, option: TestOption): void => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleSubmit = async (): Promise<void> => {
    if (!testData) {
      return;
    }

    const payload = {
      answers: testData.questions
        .map((question) => {
          const selectedOption = answers[question.id];
          return selectedOption
            ? {
                question_id: question.id,
                selected_option: selectedOption
              }
            : null;
        })
        .filter((item): item is { question_id: number; selected_option: TestOption } => item !== null)
    };

    setIsSubmitting(true);
    setError(null);

    try {
      const submitResult = await submitTest(testData.id, payload);
      setResult(submitResult);
    } catch (submitError: unknown) {
      setError(getErrorMessage(submitError, 'Не удалось отправить ответы.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (testId === null) {
    return <EmptyState title="Отсутствует id теста" description="Откройте эту страницу с query-параметром, например /test?id=20." />;
  }

  return (
    <section>
      <h1>Тест</h1>

      {isLoading ? <Loading label="Загрузка теста..." /> : null}
      {error ? <ErrorBanner message={error} /> : null}

      {!isLoading && !error && testData && testData.questions.length === 0 ? (
        <EmptyState title="В тесте нет вопросов" description="В этом тесте сейчас нет вопросов." />
      ) : null}

      {!isLoading && !error && testData && testData.questions.length > 0 ? (
        <div style={{ display: 'grid', gap: 16 }}>
          <article>
            <h3 style={{ marginBottom: 8 }}>{testData.title}</h3>
            <p className="muted">Проходной балл: {testData.passing_score}%</p>
          </article>

          {testData.questions.map((question, index) => (
            <article key={question.id} style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 12 }}>
              <p style={{ marginTop: 0 }}>
                <strong>
                  {index + 1}. {question.question_text}
                </strong>
              </p>
              <AnswerOption
                questionId={question.id}
                value="a"
                label={question.option_a}
                checked={answers[question.id] === 'a'}
                onSelect={handleAnswerChange}
              />
              <AnswerOption
                questionId={question.id}
                value="b"
                label={question.option_b}
                checked={answers[question.id] === 'b'}
                onSelect={handleAnswerChange}
              />
              <AnswerOption
                questionId={question.id}
                value="c"
                label={question.option_c}
                checked={answers[question.id] === 'c'}
                onSelect={handleAnswerChange}
              />
              <AnswerOption
                questionId={question.id}
                value="d"
                label={question.option_d}
                checked={answers[question.id] === 'd'}
                onSelect={handleAnswerChange}
              />
            </article>
          ))}

          <button type="button" onClick={() => void handleSubmit()} disabled={isSubmitting}>
            {isSubmitting ? 'Отправка...' : 'Отправить ответы'}
          </button>

          {result ? (
            <article style={{ border: '1px solid #d1fae5', background: '#ecfdf5', borderRadius: 8, padding: 12 }}>
              <strong>Результат:</strong> балл {result.score}, {result.passed ? 'пройден' : 'не пройден'}
            </article>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

interface AnswerOptionProps {
  questionId: number;
  value: TestOption;
  label: string;
  checked: boolean;
  onSelect: (questionId: number, option: TestOption) => void;
}

function AnswerOption({ questionId, value, label, checked, onSelect }: AnswerOptionProps): JSX.Element {
  return (
    <label style={{ display: 'block', marginBottom: 6 }}>
      <input
        type="radio"
        name={`question-${questionId}`}
        checked={checked}
        onChange={() => onSelect(questionId, value)}
      />{' '}
      {label}
    </label>
  );
}

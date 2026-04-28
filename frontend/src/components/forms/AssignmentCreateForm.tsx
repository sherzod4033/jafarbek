import { FormEvent, useMemo, useState } from 'react';
import type { Assignment, Course, Employee } from '../../types/domain';
import { ErrorBanner } from '../common/ErrorBanner';
import { getErrorMessage } from '../common/apiError';

interface AssignmentCreateFormProps {
  employees: Employee[];
  courses: Course[];
  onCreate: (payload: { employee_id: number; course_id: number }) => Promise<Assignment>;
  onCreated: (assignment: Assignment) => void;
  onError?: (message: string) => void;
  title?: string;
}

export function AssignmentCreateForm({
  employees,
  courses,
  onCreate,
  onCreated,
  onError,
  title = 'Назначить курс'
}: AssignmentCreateFormProps): JSX.Element {
  const [employeeId, setEmployeeId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [keepSelectionAfterAssign, setKeepSelectionAfterAssign] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasOptions = useMemo(() => employees.length > 0 && courses.length > 0, [employees.length, courses.length]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (!employeeId || !courseId) {
      setError('Выберите сотрудника и курс.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const assignment = await onCreate({ employee_id: Number(employeeId), course_id: Number(courseId) });
      onCreated(assignment);
      if (!keepSelectionAfterAssign) {
        setEmployeeId('');
        setCourseId('');
      }
    } catch (submitError: unknown) {
      const message = getErrorMessage(submitError, 'Не удалось назначить курс.');
      setError(message);
      onError?.(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="auth-form" style={{ maxWidth: 560 }}>
      <h3 style={{ marginBottom: 8 }}>{title}</h3>
      {error ? <ErrorBanner message={error} /> : null}
      {!hasOptions ? <p className="muted">Для назначения нужны доступные сотрудники и курсы.</p> : null}

      <label className="auth-label">
        Сотрудник
        <select
          value={employeeId}
          disabled={!hasOptions || isSubmitting}
          onChange={(event) => setEmployeeId(event.target.value)}
        >
          <option value="">Выберите сотрудника</option>
          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.full_name}
            </option>
          ))}
        </select>
      </label>

      <label className="auth-label">
        Курс
        <select value={courseId} disabled={!hasOptions || isSubmitting} onChange={(event) => setCourseId(event.target.value)}>
          <option value="">Выберите курс</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
      </label>

      <details style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: '10px 12px', background: '#f8fafc' }}>
        <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#0f172a' }}>Дополнительные настройки</summary>
        <div style={{ marginTop: 10 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#334155' }}>
            <input
              type="checkbox"
              checked={keepSelectionAfterAssign}
              disabled={isSubmitting || !hasOptions}
              onChange={(event) => setKeepSelectionAfterAssign(event.target.checked)}
            />
            Сохранить выбор сотрудника и курса после назначения
          </label>
        </div>
      </details>

      <button type="submit" disabled={!hasOptions || isSubmitting}>
        {isSubmitting ? 'Назначение...' : 'Назначить'}
      </button>
    </form>
  );
}

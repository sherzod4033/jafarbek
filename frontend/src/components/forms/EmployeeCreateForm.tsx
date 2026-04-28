import { FormEvent, useState } from 'react';
import type { Employee, EmployeeCreateRequest } from '../../types/domain';
import { ErrorBanner } from '../common/ErrorBanner';
import { getErrorMessage } from '../common/apiError';

interface EmployeeCreateFormProps {
  onCreate: (payload: EmployeeCreateRequest) => Promise<Employee>;
  onCreated: (employee: Employee) => void;
  onError?: (message: string) => void;
}

export function EmployeeCreateForm({
  onCreate,
  onCreated,
  onError
}: EmployeeCreateFormProps): JSX.Element {
  const [fullName, setFullName] = useState('');
  const [position, setPosition] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [hireDate, setHireDate] = useState('');
  const [status, setStatus] = useState('active');
  const [keepValuesAfterCreate, setKeepValuesAfterCreate] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (!fullName || !position || !departmentId || !hireDate || !status) {
      setError('Заполните все поля формы.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const employee = await onCreate({
        full_name: fullName,
        position,
        department_id: Number(departmentId),
        hire_date: hireDate,
        status
      });
      onCreated(employee);
      if (!keepValuesAfterCreate) {
        setFullName('');
        setPosition('');
        setDepartmentId('');
        setHireDate('');
        setStatus('active');
      }
    } catch (submitError: unknown) {
      const message = getErrorMessage(submitError, 'Не удалось создать сотрудника.');
      setError(message);
      onError?.(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="auth-form" style={{ maxWidth: 480, width: '100%' }}>
      {error ? <ErrorBanner message={error} /> : null}
      <label className="auth-label form-label-top">
        ФИО
        <input
          className="form-input"
          value={fullName}
          disabled={isSubmitting}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Иван Петров"
        />
      </label>
      <label className="auth-label form-label-top">
        Должность
        <input
          className="form-input"
          value={position}
          disabled={isSubmitting}
          onChange={(event) => setPosition(event.target.value)}
          placeholder="Оператор"
        />
      </label>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 12 }}>
        <label className="auth-label form-label-top">
          ID отдела
          <input
            className="form-input"
            type="number"
            min={1}
            value={departmentId}
            disabled={isSubmitting}
            onChange={(event) => setDepartmentId(event.target.value)}
            placeholder="3"
          />
        </label>
        <label className="auth-label form-label-top">
          Дата приема
          <input className="form-input" type="date" value={hireDate} disabled={isSubmitting} onChange={(event) => setHireDate(event.target.value)} />
        </label>
      </div>
      <details className="details-panel" style={{ marginTop: 8 }}>
        <summary className="details-summary">Дополнительные настройки</summary>
        <div style={{ display: 'grid', gap: 16, marginTop: 16 }}>
          <label className="auth-label form-label-top" style={{ margin: 0 }}>
            Статус
            <select className="form-select" value={status} disabled={isSubmitting} onChange={(event) => setStatus(event.target.value)}>
              <option value="active">Активен</option>
              <option value="inactive">Неактивен</option>
            </select>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'var(--text-main)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={keepValuesAfterCreate}
              disabled={isSubmitting}
              onChange={(event) => setKeepValuesAfterCreate(event.target.checked)}
              style={{ width: 16, height: 16, cursor: 'pointer', accentColor: 'var(--accent)' }}
            />
            Сохранить значения после успешного создания
          </label>
        </div>
      </details>
      <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ marginTop: 12 }}>
        {isSubmitting ? 'Создание...' : 'Создать сотрудника'}
      </button>
    </form>
  );
}
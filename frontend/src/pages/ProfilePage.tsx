import { useEffect, useMemo, useState } from 'react';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { Loading } from '../components/common/Loading';
import { getErrorMessage } from '../components/common/apiError';
import { DataTable, type DataTableColumn } from '../components/tables/DataTable';
import { listEmployeeAssignments } from '../services/assignmentService';
import * as authService from '../services/authService';
import { useAuth } from '../state/auth/useAuth';
import type { Assignment } from '../types/domain';
import type { AuthUser } from '../types/auth';

export function ProfilePage(): JSX.Element {
  const { session } = useAuth();

  const [me, setMe] = useState<AuthUser | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'account' | 'assignments' | 'activity'>('account');

  useEffect(() => {
    const loadProfile = async (): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const meResponse = await authService.me();
        setMe(meResponse);

        const employeeId = meResponse.employee_id ?? session?.user.employee_id;
        if (employeeId === null || employeeId === undefined) {
          setAssignments([]);
          return;
        }

        const assignmentsResponse = await listEmployeeAssignments(employeeId, { page: 1, pageSize: 50 });
        setAssignments(assignmentsResponse.items);
      } catch (loadError: unknown) {
        setError(getErrorMessage(loadError, 'Не удалось загрузить профиль.'));
      } finally {
        setIsLoading(false);
      }
    };

    void loadProfile();
  }, [session?.user.employee_id]);

  const assignmentColumns: DataTableColumn<Assignment>[] = useMemo(
    () => [
      { header: 'Курс', render: (row) => row.course_title },
      { header: 'Назначен', align: 'right', render: (row) => new Date(row.assigned_at).toLocaleDateString() },
      {
        header: 'Статус',
        align: 'center',
        render: (row) => (
          <span
            style={{
              display: 'inline-block',
              borderRadius: 999,
              padding: '2px 8px',
              background: row.status === 'completed' ? '#eff6ff' : '#f8fafc',
              border: `1px solid ${row.status === 'completed' ? '#93c5fd' : '#cbd5e1'}`,
              color: row.status === 'completed' ? '#1d4ed8' : '#334155',
              fontSize: 12,
              lineHeight: '16px'
            }}
          >
            {row.status === 'completed' ? 'Завершен' : row.status === 'assigned' ? 'Назначен' : row.status}
          </span>
        )
      }
    ],
    []
  );

  const activity = useMemo(() => {
    const completed = assignments.filter((assignment) => assignment.status === 'completed').length;
    return {
      total: assignments.length,
      completed,
      inProgress: assignments.length - completed,
      latestAssignedAt: assignments[0] ? new Date(assignments[0].assigned_at).toLocaleDateString() : 'Пока нет активности'
    };
  }, [assignments]);

  return (
    <section>
      <h1>Профиль</h1>

      {isLoading ? <Loading label="Загрузка профиля..." /> : null}
      {error ? <ErrorBanner message={error} /> : null}

      {!isLoading && !error ? (
        <>
          <div style={{ display: 'inline-flex', gap: 6, marginBottom: 12, border: '1px solid #dbe3ef', borderRadius: 10, padding: 4 }}>
            <button
              type="button"
              onClick={() => setActiveTab('account')}
              style={{
                border: 'none',
                borderRadius: 8,
                padding: '7px 10px',
                background: activeTab === 'account' ? '#e2e8f0' : 'transparent',
                cursor: 'pointer'
              }}
            >
              Учетная запись
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('assignments')}
              style={{
                border: 'none',
                borderRadius: 8,
                padding: '7px 10px',
                background: activeTab === 'assignments' ? '#e2e8f0' : 'transparent',
                cursor: 'pointer'
              }}
            >
              Назначения
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('activity')}
              style={{
                border: 'none',
                borderRadius: 8,
                padding: '7px 10px',
                background: activeTab === 'activity' ? '#e2e8f0' : 'transparent',
                cursor: 'pointer'
              }}
            >
              Активность
            </button>
          </div>

          {activeTab === 'account' ? (
            me ? (
              <article style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 12 }}>
                <p style={{ margin: 0 }}>
                  <strong>Логин:</strong> {me.username}
                </p>
                <p style={{ margin: 0 }}>
                  <strong>Роль:</strong> {me.role === 'admin' ? 'Администратор' : me.role === 'employee' ? 'Сотрудник' : me.role}
                </p>
                <p style={{ margin: 0 }}>
                  <strong>ID сотрудника:</strong> {me.employee_id ?? 'не привязан'}
                </p>
              </article>
            ) : (
              <EmptyState title="Нет данных профиля" description="Данные профиля для этой учетной записи недоступны." />
            )
          ) : null}

          {activeTab === 'assignments' ? (
            assignments.length === 0 ? (
              <EmptyState title="Нет назначений" description="К вашему профилю пока не привязаны назначения." />
            ) : (
              <DataTable rows={assignments} columns={assignmentColumns} getRowKey={(row) => row.id} />
            )
          ) : null}

          {activeTab === 'activity' ? (
            <div style={{ display: 'grid', gap: 10, maxWidth: 480 }}>
              <article style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 12, background: '#ffffff' }}>
                <strong style={{ display: 'block', marginBottom: 6 }}>Активность по назначениям</strong>
                <p className="muted" style={{ margin: 0 }}>
                  Всего: {activity.total} | Завершено: {activity.completed} | В процессе: {activity.inProgress}
                </p>
              </article>
              <article style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 12, background: '#ffffff' }}>
                <strong style={{ display: 'block', marginBottom: 6 }}>Последнее обновление</strong>
                <p className="muted" style={{ margin: 0 }}>{activity.latestAssignedAt}</p>
              </article>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}

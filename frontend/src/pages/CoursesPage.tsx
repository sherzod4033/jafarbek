import { useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { Loading } from '../components/common/Loading';
import { getErrorMessage } from '../components/common/apiError';
import { AssignmentCreateForm } from '../components/forms/AssignmentCreateForm';
import { DataTable, type DataTableColumn } from '../components/tables/DataTable';
import { createAssignment, listAssignments, listEmployeeAssignments } from '../services/assignmentService';
import { listCourses } from '../services/courseService';
import { listEmployees } from '../services/employeeService';
import { useAuth } from '../state/auth/useAuth';
import type { Assignment, Course, Employee } from '../types/domain';

export function CoursesPage(): JSX.Element {
  const { session } = useAuth();
  const role = session?.user.role;
  const selfEmployeeId = session?.user.employee_id ?? null;

  const [courses, setCourses] = useState<Course[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isViewPopoverOpen, setIsViewPopoverOpen] = useState(false);
  const [density, setDensity] = useState<'compact' | 'comfortable'>('comfortable');
  const [toasts, setToasts] = useState<Array<{ id: number; type: 'success' | 'error'; message: string }>>([]);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const loadData = async (): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const coursesResponse = await listCourses({ page: 1, pageSize: 100 });
        setCourses(coursesResponse.items);

        if (role === 'employee') {
          if (selfEmployeeId === null) {
            setAssignments([]);
            return;
          }
          const selfAssignments = await listEmployeeAssignments(selfEmployeeId, { page: 1, pageSize: 50 });
          setAssignments(selfAssignments.items);
          return;
        }

        const [employeesResponse, allAssignments] = await Promise.all([
          listEmployees({ page: 1, pageSize: 100 }),
          listAssignments({ page: 1, pageSize: 50 })
        ]);
        setEmployees(employeesResponse.items);
        setAssignments(allAssignments.items);
      } catch (loadError: unknown) {
        setError(getErrorMessage(loadError, 'Не удалось загрузить данные по курсам.'));
      } finally {
        setIsLoading(false);
      }
    };

    void loadData();
  }, [role, selfEmployeeId]);

  useEffect(() => {
    if (!isViewPopoverOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent): void => {
      if (!popoverRef.current) {
        return;
      }
      if (event.target instanceof Node && !popoverRef.current.contains(event.target)) {
        setIsViewPopoverOpen(false);
      }
    };

    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [isViewPopoverOpen]);

  const pushToast = (type: 'success' | 'error', message: string): void => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  };

  const getAssignmentStatusLabel = (status: string): string => {
    if (status === 'completed') return 'Завершен';
    if (status === 'assigned') return 'Назначен';
    return status;
  };

  const courseColumns: DataTableColumn<Course>[] = useMemo(
    () => [
      { header: 'ID', render: (row) => row.id },
      { header: 'Название', render: (row) => row.title },
      { header: 'Описание', render: (row) => row.description },
      { header: 'Создан', align: 'right', render: (row) => new Date(row.created_at).toLocaleDateString() }
    ],
    []
  );

  const assignmentColumns: DataTableColumn<Assignment>[] = useMemo(
    () => [
      { header: 'ID', render: (row) => row.id },
      { header: 'Сотрудник', render: (row) => row.employee_name },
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
              background: 'transparent',
              border: `1px solid ${row.status === 'completed' ? '#93c5fd' : '#cbd5e1'}`,
              color: row.status === 'completed' ? '#3b82f6' : '#64748b',
              fontSize: 12,
              lineHeight: '16px',
              fontWeight: 500
            }}
          >
            {getAssignmentStatusLabel(row.status)}
          </span>
        )
      }
    ],
    []
  );

  const selfAssignmentColumns: DataTableColumn<Assignment>[] = useMemo(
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
              background: 'transparent',
              border: `1px solid ${row.status === 'completed' ? '#93c5fd' : '#cbd5e1'}`,
              color: row.status === 'completed' ? '#3b82f6' : '#64748b',
              fontSize: 12,
              lineHeight: '16px',
              fontWeight: 500
            }}
          >
            {getAssignmentStatusLabel(row.status)}
          </span>
        )
      }
    ],
    []
  );

  const createAssignmentOptimistic = async (payload: { employee_id: number; course_id: number }): Promise<Assignment> => {
    const tempId = -Date.now();
    const matchedEmployee = employees.find((employee) => employee.id === payload.employee_id);
    const matchedCourse = courses.find((course) => course.id === payload.course_id);
    const optimistic: Assignment = {
      id: tempId,
      employee_id: payload.employee_id,
      employee_name: matchedEmployee?.full_name ?? `Сотрудник #${payload.employee_id}`,
      course_id: payload.course_id,
      course_title: matchedCourse?.title ?? `Курс #${payload.course_id}`,
      assigned_at: new Date().toISOString(),
      status: 'assigned'
    };

    setAssignments((prev) => [optimistic, ...prev]);

    try {
      const created = await createAssignment(payload);
      setAssignments((prev) => prev.map((assignment) => (assignment.id === tempId ? created : assignment)));
      pushToast('success', `Курс назначен сотруднику ${created.employee_name}.`);
      return created;
    } catch (submitError: unknown) {
      setAssignments((prev) => prev.filter((assignment) => assignment.id !== tempId));
      pushToast('error', getErrorMessage(submitError, 'Не удалось назначить курс.'));
      throw submitError;
    }
  };

  const handleAssignmentCreated = (): void => {
    setIsCreateModalOpen(false);
  };

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <h1 style={{ marginBottom: 6 }}>Курсы</h1>
          <p className="muted" style={{ marginTop: 0 }}>
            Каталог курсов и назначения сотрудникам.
          </p>
        </div>

        <div ref={popoverRef} style={{ position: 'relative', display: 'flex', gap: 12 }}>
          <button
            type="button"
            onClick={() => setIsViewPopoverOpen((prev) => !prev)}
            style={{
              background: '#ffffff',
              border: '1px solid var(--border-1)',
              borderRadius: 8,
              padding: '8px 14px',
              fontSize: 13,
              fontWeight: 500,
              color: 'var(--text-main)',
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
            }}
          >
            Настройки вида
          </button>
          {role !== 'employee' ? (
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              style={{
                background: '#ffffff',
                border: '1px solid var(--border-1)',
                borderRadius: 8,
                padding: '8px 14px',
                fontSize: 13,
                fontWeight: 500,
                color: 'var(--text-main)',
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
              }}
            >
              Назначить в окне
            </button>
          ) : null}
          {isViewPopoverOpen ? (
            <div
              style={{
                position: 'absolute',
                top: 40,
                right: 0,
                width: 260,
                border: '1px solid #dbe3ef',
                borderRadius: 10,
                padding: 12,
                background: '#ffffff',
                boxShadow: '0 10px 30px rgba(15, 23, 42, 0.12)',
                zIndex: 30,
                display: 'grid',
                gap: 12
              }}
            >
              <label className="auth-label" style={{ margin: 0 }}>
                Плотность
                <select value={density} onChange={(event) => setDensity(event.target.value as 'compact' | 'comfortable')}>
                  <option value="comfortable">Обычная</option>
                  <option value="compact">Компактная</option>
                </select>
              </label>
              <p className="muted" style={{ margin: 0, fontSize: 12 }}>
                Изменения действуют только на этой странице и не мешают работе.
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {isLoading ? <Loading label="Загрузка курсов..." /> : null}
      {error ? <ErrorBanner message={error} /> : null}

      {!isLoading && !error ? (
        <div style={{ display: 'grid', gap: 40 }}>
          {courses.length === 0 ? (
            <EmptyState
              title="Курсы не найдены"
              description="Сервис курсов вернул пустой список."
              actionLabel="Повторить загрузку"
              onAction={() => window.location.reload()}
            />
          ) : (
            <DataTable
              rows={courses}
              columns={courseColumns}
              density={density}
              getRowKey={(row) => row.id}
              rowActions={[
                {
                  label: 'Скрыть строку',
                  tone: 'danger',
                  onAction: (row) => {
                    setCourses((prev) => prev.filter((course) => course.id !== row.id));
                    pushToast('success', `Курс ${row.title} скрыт из списка.`);
                  }
                }
              ]}
              bulkActions={[
                {
                  label: 'Скрыть выбранные',
                  onAction: (rows) => {
                    const ids = new Set(rows.map((row) => row.id));
                    setCourses((prev) => prev.filter((course) => !ids.has(course.id)));
                    pushToast('success', `Скрыто строк курсов: ${rows.length}.`);
                  }
                }
              ]}
            />
          )}

          {role === 'employee' ? (
            assignments.length === 0 ? (
                <EmptyState
                  title="Назначений пока нет"
                  description="Сейчас вам не назначен ни один курс."
                  actionLabel="Обновить назначения"
                  onAction={() => window.location.reload()}
                />
            ) : (
              <DataTable rows={assignments} columns={selfAssignmentColumns} density={density} getRowKey={(row) => row.id} />
            )
          ) : (
            <>
              {assignments.length > 0 ? (
                <DataTable
                  rows={assignments}
                  columns={assignmentColumns}
                  density={density}
                  getRowKey={(row) => row.id}
                  rowActions={[
                    {
                      label: 'Отметить завершенным (локально)',
                      onAction: (row) => {
                        setAssignments((prev) =>
                          prev.map((assignment) =>
                            assignment.id === row.id ? { ...assignment, status: 'completed' } : assignment
                          )
                        );
                      }
                    },
                    {
                      label: 'Удалить из списка',
                      tone: 'danger',
                      onAction: (row) => {
                        setAssignments((prev) => prev.filter((assignment) => assignment.id !== row.id));
                      }
                    }
                  ]}
                  bulkActions={[
                    {
                       label: 'Отметить завершенными (локально)',
                       onAction: (rows) => {
                        const ids = new Set(rows.map((row) => row.id));
                        setAssignments((prev) =>
                          prev.map((assignment) =>
                            ids.has(assignment.id) ? { ...assignment, status: 'completed' } : assignment
                          )
                        );
                        pushToast('success', `Локально обновлено назначений: ${rows.length}.`);
                      }
                    }
                  ]}
                />
              ) : (
                <EmptyState
                  title="Назначения отсутствуют"
                  description="Создайте назначение, чтобы увидеть данные здесь."
                  actionLabel="Создать назначение"
                  onAction={() => setIsCreateModalOpen(true)}
                />
              )}
            </>
          )}
        </div>
      ) : null}

      {isCreateModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            zIndex: 100
          }}
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            style={{ maxWidth: 680, width: '100%', background: '#ffffff', borderRadius: 12, padding: 16 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong>Назначить курс</strong>
              <button type="button" onClick={() => setIsCreateModalOpen(false)} aria-label="Закрыть окно назначения курса">
                Закрыть
              </button>
            </div>
            <AssignmentCreateForm
              employees={employees}
              courses={courses}
              onCreate={createAssignmentOptimistic}
              onCreated={handleAssignmentCreated}
              title="Новое назначение"
            />
          </div>
        </div>
      ) : null}

      {toasts.length > 0 ? (
        <div
          aria-live="polite"
          style={{
            position: 'fixed',
            right: 16,
            top: 16,
            zIndex: 120,
            display: 'grid',
            gap: 8,
            maxWidth: 360
          }}
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              style={{
                border: `1px solid ${toast.type === 'success' ? '#86efac' : '#fecaca'}`,
                background: toast.type === 'success' ? '#f0fdf4' : '#fff7f7',
                borderRadius: 10,
                padding: '10px 12px',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)'
              }}
            >
              {toast.message}
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { Loading } from '../components/common/Loading';
import { getErrorMessage } from '../components/common/apiError';
import { EmployeeCreateForm } from '../components/forms/EmployeeCreateForm';
import { DataTable, type DataTableColumn } from '../components/tables/DataTable';
import { createEmployee, getEmployee, getEmployeeCard, listEmployees, saveEmployeeAccount } from '../services/employeeService';
import { useAuth } from '../state/auth/useAuth';
import type { Employee, EmployeeDetail } from '../types/domain';

export function EmployeesPage(): JSX.Element {
  const { session } = useAuth();
  const role = session?.user.role;
  const employeeId = session?.user.employee_id ?? null;

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selfEmployee, setSelfEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedEmployeeDetail, setSelectedEmployeeDetail] = useState<EmployeeDetail | null>(null);
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [isCardLoading, setIsCardLoading] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);
  const [accountUsername, setAccountUsername] = useState('');
  const [accountPassword, setAccountPassword] = useState('');
  const [isAccountSaving, setIsAccountSaving] = useState(false);
  const [isViewPopoverOpen, setIsViewPopoverOpen] = useState(false);
  const [density, setDensity] = useState<'compact' | 'comfortable'>('comfortable');
  const [sortMode, setSortMode] = useState<'recent' | 'name'>('recent');
  const [toasts, setToasts] = useState<Array<{ id: number; type: 'success' | 'error'; message: string }>>([]);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const loadData = async (): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        if (role === 'employee') {
          if (employeeId === null) {
            setSelfEmployee(null);
            return;
          }
          const data = await getEmployee(employeeId);
          setSelfEmployee(data);
          return;
        }

        const data = await listEmployees({ page: 1, pageSize: 50 });
        setEmployees(data.items);
      } catch (loadError: unknown) {
        setError(getErrorMessage(loadError, 'Не удалось загрузить сотрудников.'));
      } finally {
        setIsLoading(false);
      }
    };

    void loadData();
  }, [employeeId, role]);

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

  const getStatusLabel = (status: string): string => {
    if (status === 'active') return 'Активен';
    if (status === 'inactive') return 'Неактивен';
    return status;
  };

  const getRoleLabel = (currentRole: string): string => {
    if (currentRole === 'admin') return 'Администратор';
    if (currentRole === 'hr') return 'HR';
    if (currentRole === 'employee') return 'Сотрудник';
    return currentRole;
  };

  const closeCardModal = (): void => {
    setIsCardModalOpen(false);
    setSelectedEmployeeDetail(null);
    setCardError(null);
    setAccountUsername('');
    setAccountPassword('');
  };

  const openEmployeeCard = async (employee: Employee): Promise<void> => {
    setIsCardModalOpen(true);
    setIsCardLoading(true);
    setCardError(null);

    try {
      const detail = await getEmployeeCard(employee.id);
      setSelectedEmployeeDetail(detail);
      setAccountUsername(detail.account?.username ?? '');
      setAccountPassword('');
    } catch (loadError: unknown) {
      setSelectedEmployeeDetail(null);
      setCardError(getErrorMessage(loadError, 'Не удалось открыть карточку сотрудника.'));
    } finally {
      setIsCardLoading(false);
    }
  };

  const handleAccountSubmit = async (): Promise<void> => {
    if (!selectedEmployeeDetail) {
      return;
    }

    setIsAccountSaving(true);
    setCardError(null);

    try {
      const detail = await saveEmployeeAccount(selectedEmployeeDetail.id, {
        username: accountUsername.trim(),
        password: accountPassword
      });
      setSelectedEmployeeDetail(detail);
      setAccountUsername(detail.account?.username ?? '');
      setAccountPassword('');
      pushToast(
        'success',
        detail.account ? `Учетная запись для ${detail.full_name} сохранена.` : 'Учетная запись сохранена.'
      );
    } catch (submitError: unknown) {
      setCardError(getErrorMessage(submitError, 'Не удалось сохранить учетную запись.'));
    } finally {
      setIsAccountSaving(false);
    }
  };

  const columns: DataTableColumn<Employee>[] = useMemo(
    () => [
      { header: 'ID', align: 'right', render: (row) => row.id },
      { header: 'ФИО', render: (row) => row.full_name },
      { header: 'Должность', render: (row) => row.position },
      { header: 'Отдел', render: (row) => row.department_name },
      { header: 'Дата приема', align: 'right', render: (row) => row.hire_date },
      {
        header: 'Статус',
        align: 'center',
        render: (row) => (
          <span
            style={{
              display: 'inline-block',
              borderRadius: 999,
              padding: '2px 8px',
              background: row.status === 'active' ? '#f0fdf4' : '#f8fafc',
              border: `1px solid ${row.status === 'active' ? '#86efac' : '#cbd5e1'}`,
              color: row.status === 'active' ? '#166534' : '#334155',
              fontSize: 12,
              lineHeight: '16px'
            }}
          >
            {getStatusLabel(row.status)}
          </span>
        )
      }
    ],
    []
  );

  const visibleEmployees = useMemo(() => {
    const copy = [...employees];
    if (sortMode === 'name') {
      copy.sort((a, b) => a.full_name.localeCompare(b.full_name));
      return copy;
    }
    copy.sort((a, b) => b.id - a.id);
    return copy;
  }, [employees, sortMode]);

  const createEmployeeOptimistic = async (payload: {
    full_name: string;
    position: string;
    department_id: number;
    hire_date: string;
    status: string;
  }): Promise<Employee> => {
    const tempId = -Date.now();
    const optimisticEmployee: Employee = {
      id: tempId,
      full_name: payload.full_name,
      position: payload.position,
      department_id: payload.department_id,
      department_name: `Отдел #${payload.department_id}`,
      hire_date: payload.hire_date,
      status: payload.status
    };

    setEmployees((prev) => [optimisticEmployee, ...prev]);

    try {
      const created = await createEmployee(payload);
      setEmployees((prev) => prev.map((employee) => (employee.id === tempId ? created : employee)));
      pushToast('success', `Сотрудник ${created.full_name} создан.`);
      return created;
    } catch (submitError: unknown) {
      setEmployees((prev) => prev.filter((employee) => employee.id !== tempId));
      pushToast('error', getErrorMessage(submitError, 'Не удалось создать сотрудника.'));
      throw submitError;
    }
  };

  const handleCreated = (): void => {
    setIsCreateModalOpen(false);
  };

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <h1 style={{ marginBottom: 6 }}>Сотрудники</h1>
          <p className="muted" style={{ marginTop: 0 }}>
            Справочник сотрудников и быстрый просмотр профиля.
          </p>
        </div>

        {role !== 'employee' ? (
          <div ref={popoverRef} style={{ position: 'relative', display: 'flex', gap: 8 }}>
            <button type="button" onClick={() => setIsViewPopoverOpen((prev) => !prev)}>
              Настройки вида
            </button>
            <button type="button" onClick={() => setIsCreateModalOpen(true)} className="btn-primary" style={{ padding: '8px 14px' }}>
              Создать сотрудника
            </button>
            {isViewPopoverOpen ? (
              <div className="popover-menu">
                <label className="auth-label form-label-top" style={{ margin: 0 }}>
                  Плотность
                  <select className="form-select" value={density} onChange={(event) => setDensity(event.target.value as 'compact' | 'comfortable')}>
                    <option value="comfortable">Обычная</option>
                    <option value="compact">Компактная</option>
                  </select>
                </label>
                <label className="auth-label form-label-top" style={{ margin: 0 }}>
                  Сортировка
                  <select className="form-select" value={sortMode} onChange={(event) => setSortMode(event.target.value as 'recent' | 'name')}>
                    <option value="recent">Сначала новые</option>
                    <option value="name">По имени А-Я</option>
                  </select>
                </label>
                <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.4 }}>
                  Настройки влияют только на текущий экран и не мешают работе.
                </p>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {isLoading ? <Loading label="Загрузка сотрудников..." /> : null}
      {error ? <ErrorBanner message={error} /> : null}

      {!isLoading && !error && role === 'employee' ? (
        selfEmployee ? (
          <article style={{ border: '1px solid var(--border-1)', borderRadius: 12, padding: 16, background: 'var(--surface-1)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)' }}>
            <h3 style={{ marginTop: 0, fontSize: 18, color: 'var(--text-strong)' }}>Ваш профиль</h3>
            <p style={{ margin: '8px 0 4px', fontSize: 15 }}>
              <strong style={{ color: 'var(--text-strong)' }}>{selfEmployee.full_name}</strong> - {selfEmployee.position}
            </p>
            <p className="muted" style={{ marginBottom: 0, fontSize: 14 }}>
              {selfEmployee.department_name} | принят {selfEmployee.hire_date} | {getStatusLabel(selfEmployee.status)}
            </p>
          </article>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            <EmptyState
              title="Профиль не привязан"
              description="К вашей учетной записи не привязана карточка сотрудника."
              actionLabel="Связаться с администратором"
            />
          </div>
        )
      ) : null}

      {!isLoading && !error && role !== 'employee' ? (
        <div style={{ display: 'grid', gap: 14 }}>
          {visibleEmployees.length === 0 ? (
            <EmptyState
              title="Сотрудники не найдены"
              description="Начните с создания первой карточки сотрудника."
              actionLabel="Создать первого сотрудника"
              onAction={() => setIsCreateModalOpen(true)}
            />
          ) : (
            <DataTable
              rows={visibleEmployees}
              columns={columns}
              density={density}
              getRowKey={(row) => row.id}
              rowActions={[
                {
                  label: 'Открыть карточку',
                  onAction: (row) => {
                    void openEmployeeCard(row);
                  }
                },
                {
                  label: 'Сменить статус (локально)',
                  onAction: (row) => {
                    setEmployees((prev) =>
                      prev.map((employee) =>
                        employee.id === row.id
                          ? { ...employee, status: employee.status === 'active' ? 'inactive' : 'active' }
                          : employee
                      )
                    );
                  }
                },
                {
                  label: 'Скрыть строку',
                  tone: 'danger',
                  onAction: (row) => {
                    setEmployees((prev) => prev.filter((employee) => employee.id !== row.id));
                    pushToast('success', `Сотрудник ${row.full_name} скрыт из списка.`);
                  }
                }
              ]}
              bulkActions={[
                {
                  label: 'Скрыть выбранные',
                  onAction: (rows) => {
                    const rowIds = new Set(rows.map((row) => row.id));
                    setEmployees((prev) => prev.filter((employee) => !rowIds.has(employee.id)));
                    pushToast('success', `Скрыто строк сотрудников: ${rows.length}.`);
                  }
                }
              ]}
            />
          )}
        </div>
      ) : null}

      {isCreateModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="modal-overlay"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            className="modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <strong style={{ fontSize: 20, color: 'var(--text-strong)' }}>Новый сотрудник</strong>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                aria-label="Закрыть"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 4
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <EmployeeCreateForm onCreate={createEmployeeOptimistic} onCreated={handleCreated} />
          </div>
        </div>
      ) : null}

      {isCardModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="modal-overlay"
          onClick={closeCardModal}
        >
          <div className="modal-content" onClick={(event) => event.stopPropagation()} style={{ maxWidth: 720, width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <strong style={{ fontSize: 20, color: 'var(--text-strong)' }}>Карточка сотрудника</strong>
                <p className="muted" style={{ margin: '6px 0 0' }}>
                  Подробный профиль и управление учетной записью.
                </p>
              </div>
              <button
                type="button"
                onClick={closeCardModal}
                aria-label="Закрыть"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 4
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            {isCardLoading ? <Loading label="Загрузка карточки сотрудника..." /> : null}
            {cardError ? <ErrorBanner message={cardError} /> : null}

            {!isCardLoading && !cardError && selectedEmployeeDetail ? (
              <div style={{ display: 'grid', gap: 20 }}>
                <section
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: 12,
                    border: '1px solid var(--border-1)',
                    borderRadius: 12,
                    padding: 16,
                    background: 'var(--surface-1)'
                  }}
                >
                  <div>
                    <div className="muted" style={{ fontSize: 13 }}>ФИО</div>
                    <strong style={{ color: 'var(--text-strong)' }}>{selectedEmployeeDetail.full_name}</strong>
                  </div>
                  <div>
                    <div className="muted" style={{ fontSize: 13 }}>Должность</div>
                    <strong style={{ color: 'var(--text-strong)' }}>{selectedEmployeeDetail.position}</strong>
                  </div>
                  <div>
                    <div className="muted" style={{ fontSize: 13 }}>Отдел</div>
                    <strong style={{ color: 'var(--text-strong)' }}>{selectedEmployeeDetail.department_name}</strong>
                  </div>
                  <div>
                    <div className="muted" style={{ fontSize: 13 }}>Дата приема</div>
                    <strong style={{ color: 'var(--text-strong)' }}>{selectedEmployeeDetail.hire_date}</strong>
                  </div>
                  <div>
                    <div className="muted" style={{ fontSize: 13 }}>Статус</div>
                    <strong style={{ color: 'var(--text-strong)' }}>{getStatusLabel(selectedEmployeeDetail.status)}</strong>
                  </div>
                  <div>
                    <div className="muted" style={{ fontSize: 13 }}>ID сотрудника</div>
                    <strong style={{ color: 'var(--text-strong)' }}>#{selectedEmployeeDetail.id}</strong>
                  </div>
                </section>

                <section
                  style={{
                    display: 'grid',
                    gap: 14,
                    border: '1px solid var(--border-1)',
                    borderRadius: 12,
                    padding: 16,
                    background: 'var(--surface-1)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ margin: 0, color: 'var(--text-strong)' }}>Учетная запись</h3>
                      <p className="muted" style={{ margin: '6px 0 0' }}>
                        {selectedEmployeeDetail.account
                          ? 'У сотрудника уже есть доступ в систему. Можно обновить логин и пароль.'
                          : 'У сотрудника пока нет учетной записи. Создайте доступ в систему.'}
                      </p>
                    </div>
                    <div
                      style={{
                        borderRadius: 999,
                        padding: '4px 10px',
                        border: `1px solid ${selectedEmployeeDetail.account ? '#86efac' : '#cbd5e1'}`,
                        background: selectedEmployeeDetail.account ? '#f0fdf4' : '#f8fafc',
                        color: selectedEmployeeDetail.account ? '#166534' : '#475569',
                        fontSize: 12,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {selectedEmployeeDetail.account ? 'Аккаунт подключен' : 'Нет аккаунта'}
                    </div>
                  </div>

                  {selectedEmployeeDetail.account ? (
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                        gap: 12,
                        padding: 12,
                        borderRadius: 10,
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0'
                      }}
                    >
                      <div>
                        <div className="muted" style={{ fontSize: 13 }}>Логин</div>
                        <strong style={{ color: 'var(--text-strong)' }}>{selectedEmployeeDetail.account.username}</strong>
                      </div>
                      <div>
                        <div className="muted" style={{ fontSize: 13 }}>Роль</div>
                        <strong style={{ color: 'var(--text-strong)' }}>{getRoleLabel(selectedEmployeeDetail.account.role)}</strong>
                      </div>
                      <div>
                        <div className="muted" style={{ fontSize: 13 }}>ID аккаунта</div>
                        <strong style={{ color: 'var(--text-strong)' }}>#{selectedEmployeeDetail.account.id}</strong>
                      </div>
                    </div>
                  ) : null}

                  <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                    <label className="auth-label form-label-top" style={{ margin: 0 }}>
                      Логин
                      <input value={accountUsername} onChange={(event) => setAccountUsername(event.target.value)} required />
                    </label>
                    <label className="auth-label form-label-top" style={{ margin: 0 }}>
                      {selectedEmployeeDetail.account ? 'Новый пароль' : 'Пароль'}
                      <input
                        type="password"
                        value={accountPassword}
                        onChange={(event) => setAccountPassword(event.target.value)}
                        required
                        minLength={6}
                      />
                    </label>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button type="button" onClick={closeCardModal}>
                      Закрыть
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => void handleAccountSubmit()}
                      disabled={isAccountSaving || accountUsername.trim().length < 3 || accountPassword.length < 6}
                    >
                      {isAccountSaving ? 'Сохраняем...' : selectedEmployeeDetail.account ? 'Обновить аккаунт' : 'Создать аккаунт'}
                    </button>
                  </div>
                </section>
              </div>
            ) : null}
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

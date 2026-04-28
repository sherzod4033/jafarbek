import { useEffect, useMemo, useState } from 'react';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { Loading } from '../components/common/Loading';
import { getErrorMessage } from '../components/common/apiError';
import { getDepartmentStats, getEmployeesProgress, getSummaryReport } from '../services/reportService';
import { useAuth } from '../state/auth/useAuth';
import type { DepartmentStatsItem, EmployeeProgressItem, SummaryReport } from '../types/domain';

const REPORTS_STYLES = `
@keyframes reportsFade {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.reports-tabs {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px;
  border: 1px solid var(--border-1);
  border-radius: 12px;
  background: var(--surface-1);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
}

.reports-tab {
  border: none;
  background: transparent;
  border-radius: 8px;
  color: var(--text-muted);
  font-size: 14px;
  font-weight: 500;
  padding: 8px 16px;
  transition: all 200ms ease;
  cursor: pointer;
}

.reports-tab:hover {
  background: var(--surface-2);
  color: var(--text-main);
}

.reports-tab-active {
  background: var(--accent-soft);
  color: var(--accent-strong);
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.reports-panel {
  background: var(--surface-1);
  border: 1px solid var(--border-1);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.04);
  animation: reportsFade 300ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.reports-panel-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: baseline;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.reports-panel-head strong {
  font-size: 18px;
  color: var(--text-strong);
  letter-spacing: -0.01em;
}

.reports-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.reports-row {
  display: grid;
  grid-template-columns: 2fr 1.2fr repeat(4, minmax(80px, 1fr));
  gap: 10px;
  align-items: center;
  padding: 12px 10px;
  border-bottom: 1px solid var(--border-1);
  transition: background-color 200ms ease;
  border-radius: 8px;
}

.reports-row:hover {
  background: var(--surface-2);
}

.reports-row-header {
  font-size: 12px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 700;
  border-bottom: 2px solid var(--border-2);
  padding-bottom: 8px;
}

.reports-kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.reports-kpi {
  background: var(--surface-1);
  border: 1px solid var(--border-1);
  border-radius: 14px;
  padding: 16px 20px;
  transition: all 200ms ease;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
}

.reports-kpi:hover {
  border-color: var(--accent);
  box-shadow: 0 12px 20px -8px rgba(33, 196, 150, 0.15);
  transform: translateY(-2px);
}

.reports-switch {
  display: inline-flex;
  border: 1px solid var(--border-1);
  border-radius: 10px;
  padding: 4px;
  background: var(--surface-1);
  box-shadow: 0 2px 4px -1px rgba(0, 0, 0, 0.02);
}

.reports-switch-btn {
  border: none;
  background: transparent;
  color: var(--text-muted);
  border-radius: 8px;
  padding: 6px 14px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 200ms ease;
}

.reports-switch-btn:hover {
  color: var(--text-main);
}

.reports-switch-btn-active {
  background: var(--bg-deep-alt);
  color: var(--text-strong);
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

@media (max-width: 900px) {
  .reports-row {
    grid-template-columns: 1.4fr 1fr repeat(4, minmax(60px, 1fr));
    font-size: 13px;
  }
}

@media (max-width: 720px) {
  .reports-row {
    grid-template-columns: 1fr;
    gap: 6px;
    padding: 12px 8px;
  }
  .reports-row-header {
    display: none;
  }
}
`;

type ReportsTab = 'summary' | 'employees' | 'departments';
type ViewMode = 'aggregate' | 'individual';

export function ReportsPage(): JSX.Element {
  const { session } = useAuth();
  const role = session?.user.role;

  const [summary, setSummary] = useState<SummaryReport | null>(null);
  const [progress, setProgress] = useState<EmployeeProgressItem[]>([]);
  const [departmentStats, setDepartmentStats] = useState<DepartmentStatsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ReportsTab>('summary');
  const [viewMode, setViewMode] = useState<ViewMode>('aggregate');

  useEffect(() => {
    const loadReports = async (): Promise<void> => {
      if (role === 'employee') {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const [summaryResponse, progressResponse, departmentResponse] = await Promise.all([
          getSummaryReport(),
          getEmployeesProgress({ page: 1, pageSize: 20 }),
          getDepartmentStats()
        ]);

        setSummary(summaryResponse);
        setProgress(progressResponse.items);
        setDepartmentStats(departmentResponse);
      } catch (loadError: unknown) {
        setError(getErrorMessage(loadError, 'Не удалось загрузить отчеты.'));
      } finally {
        setIsLoading(false);
      }
    };

    void loadReports();
  }, [role]);

  const inProgressTotal = summary ? Math.max(0, summary.total_assignments - summary.completed_assignments) : 0;
  const topEmployees = useMemo(() => [...progress].sort(sortByCompletionAndScore).slice(0, 6), [progress]);
  const atRiskEmployees = useMemo(
    () => [...progress].sort((left, right) => left.completion_rate - right.completion_rate).slice(0, 5),
    [progress]
  );
  const departmentCompletionScale = useMemo(() => {
    if (departmentStats.length === 0) {
      return [];
    }

    return [...departmentStats].sort((left, right) => right.completion_rate - left.completion_rate).slice(0, 8);
  }, [departmentStats]);

  if (role === 'employee') {
    return (
      <EmptyState
        title="Отчеты ограничены"
        description="Этот раздел по политике доступа доступен только пользователям HR/Admin."
        ctaTitle="Нужен отчет?"
        ctaHint="Попросите менеджера HR/Admin экспортировать сводку и поделиться ей с вами."
      />
    );
  }

  return (
    <section>
      <style>{REPORTS_STYLES}</style>
      <h1>Отчеты</h1>
      <p className="muted">Переключайтесь между целевыми представлениями вместо одновременной загрузки всех отчетов.</p>

      {isLoading ? <Loading label="Загрузка отчетов..." /> : null}
      {error ? <ErrorBanner message={error} /> : null}

      {!isLoading && !error ? (
        <div style={{ display: 'grid', gap: 14, marginTop: 12 }}>
          <div className="reports-tabs" role="tablist" aria-label="Разделы отчетов">
            <TabButton isActive={activeTab === 'summary'} onClick={() => setActiveTab('summary')}>
              Сводка
            </TabButton>
            <TabButton isActive={activeTab === 'employees'} onClick={() => setActiveTab('employees')}>
              Сотрудники
            </TabButton>
            <TabButton isActive={activeTab === 'departments'} onClick={() => setActiveTab('departments')}>
              Отделы
            </TabButton>
          </div>

          <div className="reports-switch" role="tablist" aria-label="Режим агрегации">
            <ViewModeButton
              isActive={viewMode === 'aggregate'}
              onClick={() => setViewMode('aggregate')}
              label="Сводный"
            />
            <ViewModeButton
              isActive={viewMode === 'individual'}
              onClick={() => setViewMode('individual')}
              label="Индивидуальный"
            />
          </div>

          {activeTab === 'summary' ? (
            <div className="reports-panel">
              {summary && (viewMode === 'aggregate' || topEmployees.length > 0) ? (
                <>
                  <div className="reports-panel-head">
                    <strong>{viewMode === 'aggregate' ? 'Снимок портфеля' : 'Индивидуальный снимок'}</strong>
                    <span className="muted" style={{ fontSize: 13 }}>
                      {viewMode === 'aggregate'
                        ? 'Только проценты и производительность, без дублирования сырых итогов.'
                        : 'Лучшие и рисковые сотрудники на основе текущего списка прогресса.'}
                    </span>
                  </div>
                  {viewMode === 'aggregate' ? (
                    <>
                      <div className="reports-kpi-grid">
                        <Metric label="Процент завершения" value={`${summary.completion_rate.toFixed(1)}%`} />
                        <Metric label="Средний балл" value={summary.average_score.toFixed(1)} />
                        <Metric label="В процессе" value={inProgressTotal} />
                        <Metric
                          label="Назначений на сотрудника"
                          value={
                            summary.total_employees > 0
                              ? (summary.total_assignments / summary.total_employees).toFixed(2)
                              : '0.00'
                          }
                        />
                      </div>
                      <div style={{ marginTop: 12 }}>
                        <strong style={{ display: 'inline-block', marginBottom: 8 }}>Шкала завершения по отделам</strong>
                        <CompletionScaleChart rows={departmentCompletionScale} />
                      </div>
                    </>
                  ) : (
                    <div style={{ display: 'grid', gap: 12 }}>
                      <SimpleList
                        title="Лучшие результаты"
                        subtitle="Сортировка по завершению, затем по баллу."
                        columns={['Сотрудник', 'Отдел', 'Завершение', 'Средний балл']}
                        rows={topEmployees.map((row) => ({
                          key: row.employee_id,
                          cells: [
                            row.full_name,
                            row.department_name,
                            `${row.completion_rate.toFixed(1)}%`,
                            row.average_score.toFixed(1)
                          ]
                        }))}
                      />
                      <SimpleList
                        title="Сотрудники в зоне риска"
                        subtitle="Самый низкий процент завершения в текущем наборе данных."
                        columns={['Сотрудник', 'Отдел', 'Назначено', 'Завершено']}
                        rows={atRiskEmployees.map((row) => ({
                          key: row.employee_id,
                          cells: [
                            row.full_name,
                            row.department_name,
                            String(row.assigned_courses),
                            String(row.completed_courses)
                          ]
                        }))}
                      />
                    </div>
                  )}
                </>
              ) : (
                <EmptyState
                  title="Нет сводки"
                  description="Эндпоинт сводного отчета не вернул данных."
                  ctaTitle="Начните с одного назначения"
                  ctaHint="Когда появятся учебные назначения, это представление сводки станет полезным."
                />
              )}
            </div>
          ) : null}

          {activeTab === 'employees' ? (
            <div className="reports-panel">
              {progress.length === 0 ? (
                <EmptyState
                  title="Нет прогресса сотрудников"
                  description="Отчет по прогрессу сотрудников пуст."
                  ctaTitle="Стимулируйте активность"
                  ctaHint="Назначьте хотя бы один курс и проверьте позже после первых завершений."
                />
              ) : (
                <SimpleList
                  title={viewMode === 'aggregate' ? 'Прогресс сотрудников' : 'Детализация по сотрудникам'}
                  subtitle={
                    viewMode === 'aggregate'
                      ? 'Полный список с контекстом производительности и качества.'
                      : 'Целевое индивидуальное представление, отсортированное по проценту завершения.'
                  }
                  columns={
                    viewMode === 'aggregate'
                      ? ['Сотрудник', 'Отдел', 'Назначено', 'Завершено', 'Завершение', 'Средний балл']
                      : ['Сотрудник', 'Отдел', 'Завершение', 'Средний балл', 'Назначено', 'Завершено']
                  }
                  rows={[...progress]
                    .sort(viewMode === 'aggregate' ? sortByName : sortByCompletionAndScore)
                    .map((row) => ({
                      key: row.employee_id,
                      cells:
                        viewMode === 'aggregate'
                          ? [
                            row.full_name,
                            row.department_name,
                            String(row.assigned_courses),
                            String(row.completed_courses),
                            `${row.completion_rate.toFixed(1)}%`,
                            row.average_score.toFixed(1)
                          ]
                          : [
                            row.full_name,
                            row.department_name,
                            `${row.completion_rate.toFixed(1)}%`,
                            row.average_score.toFixed(1),
                            String(row.assigned_courses),
                            String(row.completed_courses)
                          ]
                    }))}
                />
              )}
            </div>
          ) : null}

          {activeTab === 'departments' ? (
            <div className="reports-panel">
              {departmentStats.length === 0 ? (
                <EmptyState
                  title="Нет статистики по отделам"
                  description="Эндпоинт статистики отделов не вернул данных."
                  ctaTitle="Подготовьте сводку по отделам"
                  ctaHint="Привяжите сотрудников к отделам, чтобы можно было рассчитать агрегированную статистику."
                />
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  <SimpleList
                    title="Статистика по отделам"
                    subtitle="Сводная нагрузка и качество по отделам."
                    columns={['Отдел', 'Сотрудники', 'Назначения', 'Завершено', 'Завершение', 'Средний балл']}
                    rows={[...departmentStats].sort(sortDepartmentRows).map((row) => ({
                      key: row.department_id,
                      cells: [
                        row.department_name,
                        String(row.employees_total),
                        String(row.assignments_total),
                        String(row.completed_total),
                        `${row.completion_rate.toFixed(1)}%`,
                        row.average_score.toFixed(1)
                      ]
                    }))}
                  />
                  {viewMode === 'individual' ? (
                      <SimpleList
                        title="Лидеры отделов"
                        subtitle="Отделы отсортированы по проценту завершения с тай-брейком по баллу."
                        columns={['Отдел', 'Завершение', 'Средний балл', 'Сотрудники']}
                      rows={[...departmentStats].sort(sortDepartmentRows).slice(0, 5).map((row) => ({
                        key: `${row.department_id}-leader`,
                        cells: [
                          row.department_name,
                          `${row.completion_rate.toFixed(1)}%`,
                          row.average_score.toFixed(1),
                          String(row.employees_total)
                        ]
                      }))}
                    />
                  ) : null}
                </div>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

interface TabButtonProps {
  isActive: boolean;
  onClick: () => void;
  children: string;
}

function TabButton({ isActive, onClick, children }: TabButtonProps): JSX.Element {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      className={`reports-tab${isActive ? ' reports-tab-active' : ''}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

interface ViewModeButtonProps {
  isActive: boolean;
  onClick: () => void;
  label: string;
}

function ViewModeButton({ isActive, onClick, label }: ViewModeButtonProps): JSX.Element {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      className={`reports-switch-btn${isActive ? ' reports-switch-btn-active' : ''}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

interface MetricProps {
  label: string;
  value: number | string;
}

function Metric({ label, value }: MetricProps): JSX.Element {
  return (
    <article className="reports-kpi">
      <div className="muted" style={{ fontSize: 13, marginBottom: 4 }}>{label}</div>
      <strong style={{ fontSize: 21, lineHeight: 1.2 }}>{value}</strong>
    </article>
  );
}

interface SimpleListProps {
  title: string;
  subtitle?: string;
  columns: string[];
  rows: Array<{ key: string | number; cells: string[] }>;
}

function SimpleList({ title, subtitle, columns, rows }: SimpleListProps): JSX.Element {
  return (
    <div>
      <div className="reports-panel-head">
        <strong>{title}</strong>
        {subtitle ? <span className="muted" style={{ fontSize: 12 }}>{subtitle}</span> : null}
      </div>
      <ul className="reports-list">
        <li className="reports-row reports-row-header">
          {columns.map((column) => (
            <span key={column}>{column}</span>
          ))}
        </li>
        {rows.map((row) => (
          <li key={row.key} className="reports-row">
            {row.cells.map((cell, index) => (
              <span key={`${row.key}-${columns[index]}`}>{cell}</span>
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}

interface CompletionScaleChartProps {
  rows: DepartmentStatsItem[];
}

function CompletionScaleChart({ rows }: CompletionScaleChartProps): JSX.Element {
  if (rows.length === 0) {
    return <p className="muted" style={{ margin: 0 }}>Нет данных по отделам для графика.</p>;
  }

  const maxRate = Math.max(...rows.map((row) => row.completion_rate), 1);

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, paddingBottom: 8, borderBottom: '1px solid var(--border-1)' }}>
        <span>Прогресс отдела (относительно максимума)</span>
        <span>Завершение • Средний балл</span>
      </div>
      {rows.map((row) => {
        const widthPercent = Math.max(2, (row.completion_rate / maxRate) * 100);

        return (
          <div key={row.department_id} style={{ display: 'grid', gridTemplateColumns: 'minmax(120px, 1.5fr) 4fr minmax(100px, 1fr)', gap: 16, alignItems: 'center' }}>
            <div style={{ fontSize: 14, color: 'var(--text-strong)', fontWeight: 600 }}>{row.department_name}</div>
            <div style={{ border: '1px solid var(--border-1)', borderRadius: 10, padding: 4, background: 'var(--surface-2)', display: 'flex', alignItems: 'center' }}>
              <div
                style={{
                  width: `${widthPercent}%`,
                  minHeight: 14,
                  borderRadius: 6,
                  background: 'linear-gradient(90deg, var(--accent) 0%, var(--accent-strong) 100%)',
                  boxShadow: '0 2px 4px rgba(33, 196, 150, 0.2)'
                }}
              />
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-strong)', display: 'flex', justifyContent: 'flex-end', gap: 6, alignItems: 'baseline' }}>
              <span style={{ color: 'var(--accent-strong)' }}>{row.completion_rate.toFixed(1)}%</span>
              <span style={{ color: 'var(--text-muted)' }}>•</span>
              <span>{row.average_score.toFixed(1)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function sortByCompletionAndScore(left: EmployeeProgressItem, right: EmployeeProgressItem): number {
  if (right.completion_rate !== left.completion_rate) {
    return right.completion_rate - left.completion_rate;
  }

  return right.average_score - left.average_score;
}

function sortByName(left: EmployeeProgressItem, right: EmployeeProgressItem): number {
  return left.full_name.localeCompare(right.full_name);
}

function sortDepartmentRows(left: DepartmentStatsItem, right: DepartmentStatsItem): number {
  if (right.completion_rate !== left.completion_rate) {
    return right.completion_rate - left.completion_rate;
  }

  return right.average_score - left.average_score;
}

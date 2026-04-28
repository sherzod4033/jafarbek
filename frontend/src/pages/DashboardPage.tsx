import { useEffect, useMemo, useState } from 'react';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { Loading } from '../components/common/Loading';
import { getErrorMessage } from '../components/common/apiError';
import { getEmployeesProgress, getSummaryReport } from '../services/reportService';
import type { EmployeeProgressItem, SummaryReport } from '../types/domain';

const DASHBOARD_STYLES = `
@keyframes dashboardFadeInUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.dashboard-card {
  border: 1px solid var(--border-1);
  border-radius: 12px;
  padding: 20px;
  background: var(--surface-1);
  transition: border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
  animation: dashboardFadeInUp 320ms ease both;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
}

.dashboard-card:hover {
  border-color: var(--accent);
  box-shadow: 0 12px 20px -8px rgba(33, 196, 150, 0.15);
  transform: translateY(-2px);
}

.dashboard-card-inner {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-top: 12px;
}

.dashboard-card-value-wrap {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.trend-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
}

.trend-badge.positive {
  color: #15803d;
  background: #dcfce7;
}

.trend-badge.negative {
  color: #c2410c;
  background: #ffedd5;
}

.trend-badge.neutral {
  color: #475569;
  background: #f1f5f9;
}

.sparkline-wrap {
  width: 100px;
  height: 50px;
  margin-left: 16px;
  flex-shrink: 0;
}

.dashboard-control {
  border: 1px solid var(--border-1);
  border-radius: 8px;
  padding: 8px 10px;
  background: var(--surface-1);
  color: var(--text-strong);
  transition: border-color 200ms ease;
}

.dashboard-control:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-soft);
}

.dashboard-switch {
  display: inline-flex;
  border: 1px solid var(--border-1);
  border-radius: 9px;
  padding: 3px;
  background: var(--surface-1);
}

.dashboard-switch-btn {
  border: none;
  background: transparent;
  color: var(--text-muted);
  border-radius: 7px;
  padding: 6px 10px;
  font-size: 13px;
  cursor: pointer;
  transition: all 200ms ease;
}

.dashboard-switch-btn:hover {
  color: var(--text-main);
}

.dashboard-switch-btn-active {
  background: var(--surface-2);
  color: var(--text-strong);
  font-weight: 600;
}

.dashboard-chart-wrap {
  border: 1px solid var(--border-1);
  border-radius: 16px;
  background: var(--surface-1);
  padding: 20px 24px;
  animation: dashboardFadeInUp 360ms ease both;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.04);
}

.chart-bar-row {
  display: grid;
  grid-template-columns: minmax(140px, 1.5fr) 4fr minmax(100px, 1fr);
  gap: 16px;
  align-items: center;
  padding: 8px;
  border-radius: 12px;
  transition: background-color 200ms ease;
  cursor: pointer;
}

.chart-bar-row:hover {
  background: var(--surface-2);
}

.chart-bar-track {
  border: 1px solid var(--border-1);
  border-radius: 10px;
  padding: 4px;
  background: var(--surface-2);
  display: flex;
  align-items: center;
}

.chart-bar-fill {
  min-height: 14px;
  border-radius: 6px;
  background: linear-gradient(90deg, var(--accent) 0%, var(--accent-strong) 100%);
  box-shadow: 0 2px 4px rgba(33, 196, 150, 0.2);
  transition: transform 200ms ease, filter 200ms ease;
  transform-origin: left center;
}

.chart-bar-row:hover .chart-bar-fill {
  transform: scaleY(1.15);
  filter: brightness(1.1);
}
`;

type RangePreset = 'last7' | 'last30' | 'quarter';
type InsightMode = 'aggregate' | 'individual';

// Helper functions for mock data processing
function buildTrend(summary: SummaryReport): number[] {
  // Simple mock trend relative to the current completion rate
  const base = summary.completion_rate;
  return [
    Math.max(0, base - 15),
    Math.max(0, base - 10),
    Math.max(0, base - 12),
    Math.max(0, base - 5),
    Math.max(0, base - 8),
    Math.max(0, base - 2),
    base
  ];
}

function generateSparklineData(currentValue: number, trendPercent: number): number[] {
  // Generates 7 mock data points leading up to the current value based on the trend
  const startValue = currentValue / (1 + trendPercent / 100);
  const data = [startValue];
  let curr = startValue;
  for (let i = 1; i < 6; i++) {
    // Random walk towards the final value
    const remainingSteps = 7 - i;
    const expectedStep = (currentValue - curr) / remainingSteps;
    const noise = (Math.random() - 0.5) * Math.abs(currentValue - startValue) * 0.4;
    curr += expectedStep + noise;
    data.push(Math.max(0, curr));
  }
  data.push(currentValue);
  return data;
}

function getTopPerformer(employees: EmployeeProgressItem[]): EmployeeProgressItem | null {
  if (employees.length === 0) {
    return null;
  }
  return employees.reduce((prev, current) =>
    (prev.completion_rate > current.completion_rate ? prev : current)
  );
}

function getEmployeeDistribution(employees: EmployeeProgressItem[]): EmployeeProgressItem[] {
  // Sort employees by completion rate descending and take top 8
  return [...employees]
    .sort((a, b) => b.completion_rate - a.completion_rate)
    .slice(0, 8);
}

export function DashboardPage(): JSX.Element {
  const [summary, setSummary] = useState<SummaryReport | null>(null);
  const [employees, setEmployees] = useState<EmployeeProgressItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rangePreset, setRangePreset] = useState<RangePreset>('last30');
  const [insightMode, setInsightMode] = useState<InsightMode>('aggregate');
  const [fromDate, setFromDate] = useState('2026-02-01');
  const [toDate, setToDate] = useState('2026-03-09');

  useEffect(() => {
    const loadSummary = async (): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const [summaryData, employeesData] = await Promise.all([
          getSummaryReport(),
          getEmployeesProgress({ page: 1, pageSize: 50 })
        ]);
        setSummary(summaryData);
        setEmployees(employeesData.items);
      } catch (loadError: unknown) {
        setError(getErrorMessage(loadError, 'Не удалось загрузить данные панели.'));
      } finally {
        setIsLoading(false);
      }
    };

    void loadSummary();
  }, []);

  const trend = useMemo(() => (summary ? buildTrend(summary) : []), [summary]);
  const topEmployee = useMemo(() => getTopPerformer(employees), [employees]);
  const employeeDistribution = useMemo(() => getEmployeeDistribution(employees), [employees]);
  const inProgressAssignments = summary ? Math.max(0, summary.total_assignments - summary.completed_assignments) : 0;

  // Mock trend percentages for the cards
  const assignmentsTrend = 15;
  const inProgressTrend = -4;
  const completionTrend = 8;
  const scoreTrend = 2;

  const assignmentsSparkline = useMemo(() => summary ? generateSparklineData(summary.total_assignments, assignmentsTrend) : [], [summary, assignmentsTrend]);
  const inProgressSparkline = useMemo(() => generateSparklineData(inProgressAssignments, inProgressTrend), [inProgressAssignments, inProgressTrend]);
  const completionSparkline = useMemo(() => summary ? generateSparklineData(summary.completion_rate, completionTrend) : [], [summary, completionTrend]);
  const scoreSparkline = useMemo(() => summary ? generateSparklineData(summary.average_score, scoreTrend) : [], [summary, scoreTrend]);

  return (
    <section>
      <style>{DASHBOARD_STYLES}</style>
      <h1>Панель</h1>
      <p className="muted">Ключевые сигналы платформы с кратким контекстом по трендам.</p>

      {isLoading ? <Loading label="Загрузка сводки..." /> : null}
      {error ? <ErrorBanner message={error} /> : null}

      {!isLoading && !error && !summary ? (
        <EmptyState
          title="Сводки пока нет"
          description="Эндпоинт сводного отчета не вернул данных."
          ctaTitle="Создайте первый набор данных"
          ctaHint="Назначьте хотя бы один курс, чтобы появились KPI-карточки и линии тренда."
        />
      ) : null}

      {!isLoading && !error && summary ? (
        <div style={{ display: 'grid', gap: 16, marginTop: 16 }}>
          <header
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <strong style={{ display: 'block' }}>Окно обзора</strong>
              <p className="muted" style={{ margin: '4px 0 0' }}>Переключение режимов использует только текущие API отчетов.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <div className="dashboard-switch" role="tablist" aria-label="Режим аналитики">
                <ModeButton
                  isActive={insightMode === 'aggregate'}
                  onClick={() => setInsightMode('aggregate')}
                  label="Сводный"
                />
                <ModeButton
                  isActive={insightMode === 'individual'}
                  onClick={() => setInsightMode('individual')}
                  label="Индивидуальный"
                />
              </div>
              <select
                className="dashboard-control"
                value={rangePreset}
                onChange={(event) => setRangePreset(event.target.value as RangePreset)}
              >
                <option value="last7">Последние 7 дней</option>
                <option value="last30">Последние 30 дней</option>
                <option value="quarter">Текущий квартал</option>
              </select>
              <input
                className="dashboard-control"
                type="date"
                value={fromDate}
                onChange={(event) => setFromDate(event.target.value)}
              />
              <input
                className="dashboard-control"
                type="date"
                value={toDate}
                onChange={(event) => setToDate(event.target.value)}
              />
            </div>
          </header>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
            {insightMode === 'aggregate' ? (
              <>
                <SummaryCard
                  label="Всего назначений"
                  value={summary.total_assignments}
                  delay={40}
                  trend={assignmentsTrend}
                  sparklineData={assignmentsSparkline}
                  sparklineColor="#8b5cf6"
                />
                <SummaryCard
                  label="В процессе"
                  value={inProgressAssignments}
                  delay={90}
                  trend={inProgressTrend}
                  sparklineData={inProgressSparkline}
                  sparklineColor="#f97316"
                />
                <SummaryCard
                  label="Процент завершения"
                  value={`${summary.completion_rate.toFixed(1)}%`}
                  delay={140}
                  trend={completionTrend}
                  sparklineData={completionSparkline}
                  sparklineColor="#21c496"
                />
                <SummaryCard
                  label="Средний балл"
                  value={summary.average_score.toFixed(1)}
                  delay={190}
                  trend={scoreTrend}
                  sparklineData={scoreSparkline}
                  sparklineColor="#3b82f6"
                />
              </>
            ) : (
              <>
                <SummaryCard
                  label="Лучший результат"
                  value={topEmployee ? `${topEmployee.full_name}` : 'Нет данных'}
                  delay={40}
                />
                <SummaryCard
                  label="Лучшее завершение"
                  value={topEmployee ? `${topEmployee.completion_rate.toFixed(1)}%` : '0.0%'}
                  delay={90}
                />
                <SummaryCard
                  label="Лучший средний балл"
                  value={topEmployee ? topEmployee.average_score.toFixed(1) : '0.0'}
                  delay={140}
                />
                <SummaryCard
                  label="Сотрудников в выборке"
                  value={employees.length}
                  delay={190}
                />
              </>
            )}
          </div>

          <section className="dashboard-chart-wrap">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                marginBottom: 8,
                flexWrap: 'wrap'
              }}
            >
              <strong>{insightMode === 'aggregate' ? 'Тренд завершения' : 'Завершение по сотрудникам'}</strong>
              <span className="muted" style={{ fontSize: 13 }}>
                {insightMode === 'aggregate'
                  ? `Ось процента 0-100 | ${fromDate} - ${toDate}`
                  : `Топ-8 сотрудников по завершению | балл показан в подсказках`}
              </span>
            </div>
            {insightMode === 'aggregate' ? (
              <SimpleLineChart values={trend} fromDate={fromDate} toDate={toDate} />
            ) : (
              <EmployeeBarChart rows={employeeDistribution} />
            )}
          </section>
        </div>
      ) : null}
    </section>
  );
}

interface SparklineChartProps {
  data: number[];
  color: string;
}

function SparklineChart({ data, color }: SparklineChartProps) {
  if (data.length < 2) return null;
  const width = 100;
  const height = 50;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const padding = 4;

  const innerWidth = width;
  const innerHeight = height - padding * 2;

  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * innerWidth;
    const y = padding + innerHeight - ((val - min) / range) * innerHeight;
    return `${x},${y}`;
  });

  const path = `M 0,${height} L ${points.join(' L ')} L ${width},${height} Z`;

  // Remove the # character to use it as a valid ID
  const gradientId = `spark-${color.replace('#', '')}`;

  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={path} fill={`url(#${gradientId})`} />
      <polyline points={points.join(' ')} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface SummaryCardProps {
  label: string;
  value: number | string;
  delay: number;
  trend?: number;
  sparklineData?: number[];
  sparklineColor?: string;
}

interface ModeButtonProps {
  isActive: boolean;
  onClick: () => void;
  label: string;
}

function ModeButton({ isActive, onClick, label }: ModeButtonProps): JSX.Element {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      className={`dashboard-switch-btn${isActive ? ' dashboard-switch-btn-active' : ''}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function SummaryCard({ label, value, delay, trend, sparklineData, sparklineColor = '#8b5cf6' }: SummaryCardProps): JSX.Element {
  return (
    <article className="dashboard-card" style={{ animationDelay: `${delay}ms` }}>
      <div className="muted" style={{ fontSize: 14, fontWeight: 500 }}>{label}</div>
      <div className="dashboard-card-inner">
        <div className="dashboard-card-content">
          <div className="dashboard-card-value-wrap">
            <strong style={{ fontSize: 28, lineHeight: 1 }}>{value}</strong>
            {trend !== undefined && (
              <span className={`trend-badge ${trend > 0 ? 'positive' : trend < 0 ? 'negative' : 'neutral'}`}>
                {trend > 0 ? '↑' : trend < 0 ? '↓' : '−'} {Math.abs(trend)}%
              </span>
            )}
          </div>
          {trend !== undefined && (
            <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>
              по сравнению с прошлой неделей
            </div>
          )}
        </div>
        {sparklineData && sparklineData.length > 0 && (
          <div className="sparkline-wrap">
            <SparklineChart data={sparklineData} color={sparklineColor} />
          </div>
        )}
      </div>
    </article>
  );
}

interface SimpleLineChartProps {
  values: number[];
  fromDate: string;
  toDate: string;
}

function SimpleLineChart({ values, fromDate, toDate }: SimpleLineChartProps): JSX.Element {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const width = 700;
  const height = 260;
  const left = 44;
  const top = 16;
  const innerWidth = width - left - 16;
  const innerHeight = height - top - 28;
  const yTicks = [0, 20, 40, 60, 80, 100];

  const points = values.map((value, index) => {
    const x = left + (index * innerWidth) / Math.max(values.length - 1, 1);
    const y = top + innerHeight - (Math.max(0, Math.min(100, value)) / 100) * innerHeight;

    return { x, y, value, index };
  });

  const polyline = points.map((point) => `${point.x},${point.y}`).join(' ');

  const minValue = values.length > 0 ? Math.min(...values) : 0;
  const maxValue = values.length > 0 ? Math.max(...values) : 0;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>
        <span>Ось Y: процент завершения (%)</span>
        <span>
          Диапазон {minValue.toFixed(0)}-{maxValue.toFixed(0)} | {fromDate} - {toDate}
        </span>
      </div>
      <div style={{ position: 'relative' }}>
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="График процента завершения" style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
          {yTicks.map((tick) => {
            const y = top + innerHeight - (tick / 100) * innerHeight;

            return (
              <g key={tick}>
                <line x1={left} y1={y} x2={width - 16} y2={y} stroke="var(--border-1)" strokeDasharray="3 4" />
                <text x={left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--text-muted)">
                  {tick}
                </text>
              </g>
            );
          })}

          <line x1={left} y1={top + innerHeight} x2={width - 16} y2={top + innerHeight} stroke="var(--border-2)" />
          <line x1={left} y1={top} x2={left} y2={top + innerHeight} stroke="var(--border-2)" />

          <polyline fill="none" stroke="var(--accent)" strokeWidth="3" points={polyline} style={{ filter: 'drop-shadow(0 4px 6px rgba(33, 196, 150, 0.2))' }} />

          {points.map((point) => (
            <g key={`${point.x}-${point.y}`}
              onMouseEnter={() => setHoveredPoint(point.index)}
              onMouseLeave={() => setHoveredPoint(null)}
              style={{ cursor: 'pointer' }}>
              <circle
                cx={point.x}
                cy={point.y}
                r={hoveredPoint === point.index ? "6" : "4"}
                fill={hoveredPoint === point.index ? "var(--accent-strong)" : "var(--surface-1)"}
                stroke={hoveredPoint === point.index ? "var(--surface-1)" : "var(--accent)"}
                strokeWidth="2"
                style={{ transition: 'all 200ms ease' }}
              />
              <text x={point.x} y={top + innerHeight + 16} textAnchor="middle" fontSize="11" fill="var(--text-muted)" fontWeight="500">
                Н{point.index + 1}
              </text>

              {hoveredPoint === point.index && (
                <g>
                  <rect x={point.x - 24} y={point.y - 34} width="48" height="22" rx="4" fill="var(--text-strong)" />
                  <text x={point.x} y={point.y - 19} textAnchor="middle" fontSize="11" fill="var(--surface-1)" fontWeight="600">
                    {point.value.toFixed(0)}%
                  </text>
                </g>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

interface EmployeeBarChartProps {
  rows: EmployeeProgressItem[];
}

function EmployeeBarChart({ rows }: EmployeeBarChartProps): JSX.Element {
  if (rows.length === 0) {
    return <p className="muted" style={{ margin: 0 }}>Для индивидуального режима нет данных по сотрудникам.</p>;
  }

  const maxRate = Math.max(...rows.map((item) => item.completion_rate), 1);

  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, paddingBottom: 8, borderBottom: '1px solid var(--border-1)', marginBottom: 4 }}>
        <span>Сотрудник (отдел)</span>
        <span>Завершение • Средний балл</span>
      </div>
      {rows.map((row) => {
        const widthPercent = Math.max(2, (row.completion_rate / maxRate) * 100);

        return (
          <div key={row.employee_id} className="chart-bar-row">
            <div style={{ fontSize: 13, color: 'var(--text-strong)', fontWeight: 600 }}>
              {row.full_name}
              <span className="muted" style={{ display: 'block', fontSize: 12, fontWeight: 400 }}>{row.department_name}</span>
            </div>
            <div className="chart-bar-track">
              <div
                className="chart-bar-fill"
                style={{ width: `${widthPercent}%` }}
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

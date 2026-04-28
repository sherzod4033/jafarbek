import { apiClient } from './apiClient';
import type {
  DepartmentStatsItem,
  EmployeeProgressItem,
  PaginatedResponse,
  SummaryReport
} from '../types/domain';

interface EmployeeProgressParams {
  page?: number;
  pageSize?: number;
  departmentId?: number;
  status?: string;
  search?: string;
}

function buildQuery(params: EmployeeProgressParams): string {
  const query = new URLSearchParams();

  if (params.page !== undefined) {
    query.set('page', String(params.page));
  }
  if (params.pageSize !== undefined) {
    query.set('page_size', String(params.pageSize));
  }
  if (params.departmentId !== undefined) {
    query.set('department_id', String(params.departmentId));
  }
  if (params.status !== undefined && params.status.length > 0) {
    query.set('status', params.status);
  }
  if (params.search !== undefined && params.search.length > 0) {
    query.set('search', params.search);
  }

  const raw = query.toString();
  return raw.length > 0 ? `?${raw}` : '';
}

export function getSummaryReport(): Promise<SummaryReport> {
  return apiClient<SummaryReport>('/reports/summary');
}

export function getEmployeesProgress(
  params: EmployeeProgressParams = {}
): Promise<PaginatedResponse<EmployeeProgressItem>> {
  return apiClient<PaginatedResponse<EmployeeProgressItem>>(
    `/reports/employees-progress${buildQuery(params)}`
  );
}

export function getDepartmentStats(): Promise<DepartmentStatsItem[]> {
  return apiClient<DepartmentStatsItem[]>('/reports/department-stats');
}

import { apiClient } from './apiClient';
import type {
  Employee,
  EmployeeAccountUpsertRequest,
  EmployeeCreateRequest,
  EmployeeDetail,
  PaginatedResponse
} from '../types/domain';

interface ListEmployeesParams {
  page?: number;
  pageSize?: number;
  departmentId?: number;
  status?: string;
  search?: string;
}

function buildQuery(params: ListEmployeesParams): string {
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

export function listEmployees(params: ListEmployeesParams = {}): Promise<PaginatedResponse<Employee>> {
  return apiClient<PaginatedResponse<Employee>>(`/employees${buildQuery(params)}`);
}

export function getEmployee(employeeId: number): Promise<Employee> {
  return apiClient<Employee>(`/employees/${employeeId}`);
}

export function getEmployeeCard(employeeId: number): Promise<EmployeeDetail> {
  return apiClient<EmployeeDetail>(`/employees/${employeeId}/card`);
}

export function createEmployee(payload: EmployeeCreateRequest): Promise<Employee> {
  return apiClient<Employee>('/employees', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function saveEmployeeAccount(
  employeeId: number,
  payload: EmployeeAccountUpsertRequest
): Promise<EmployeeDetail> {
  return apiClient<EmployeeDetail>(`/employees/${employeeId}/account`, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

import { apiClient } from './apiClient';
import type { Assignment, AssignmentCreateRequest, AssignmentStatus, PaginatedResponse } from '../types/domain';

interface ListAssignmentsParams {
  page?: number;
  pageSize?: number;
  employeeId?: number;
  courseId?: number;
  status?: AssignmentStatus;
}

function buildQuery(params: ListAssignmentsParams): string {
  const query = new URLSearchParams();

  if (params.page !== undefined) {
    query.set('page', String(params.page));
  }
  if (params.pageSize !== undefined) {
    query.set('page_size', String(params.pageSize));
  }
  if (params.employeeId !== undefined) {
    query.set('employee_id', String(params.employeeId));
  }
  if (params.courseId !== undefined) {
    query.set('course_id', String(params.courseId));
  }
  if (params.status !== undefined) {
    query.set('status', params.status);
  }

  const raw = query.toString();
  return raw.length > 0 ? `?${raw}` : '';
}

export function createAssignment(payload: AssignmentCreateRequest): Promise<Assignment> {
  return apiClient<Assignment>('/assignments', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function listAssignments(params: ListAssignmentsParams = {}): Promise<PaginatedResponse<Assignment>> {
  return apiClient<PaginatedResponse<Assignment>>(`/assignments${buildQuery(params)}`);
}

export function listEmployeeAssignments(
  employeeId: number,
  params: Omit<ListAssignmentsParams, 'employeeId'> = {}
): Promise<PaginatedResponse<Assignment>> {
  return apiClient<PaginatedResponse<Assignment>>(
    `/employees/${employeeId}/assignments${buildQuery(params)}`
  );
}

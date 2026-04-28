import { apiClient } from './apiClient';
import type { Course, CourseCreateRequest, PaginatedResponse } from '../types/domain';

interface ListCoursesParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

function buildQuery(params: ListCoursesParams): string {
  const query = new URLSearchParams();

  if (params.page !== undefined) {
    query.set('page', String(params.page));
  }
  if (params.pageSize !== undefined) {
    query.set('page_size', String(params.pageSize));
  }
  if (params.search !== undefined && params.search.length > 0) {
    query.set('search', params.search);
  }

  const raw = query.toString();
  return raw.length > 0 ? `?${raw}` : '';
}

export function listCourses(params: ListCoursesParams = {}): Promise<PaginatedResponse<Course>> {
  return apiClient<PaginatedResponse<Course>>(`/courses${buildQuery(params)}`);
}

export function getCourse(courseId: number): Promise<Course> {
  return apiClient<Course>(`/courses/${courseId}`);
}

export function createCourse(payload: CourseCreateRequest): Promise<Course> {
  return apiClient<Course>('/courses', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

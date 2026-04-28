export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  page_size: number;
  total: number;
}

export interface Employee {
  id: number;
  full_name: string;
  position: string;
  department_id: number;
  department_name: string;
  hire_date: string;
  status: string;
}

export interface EmployeeAccount {
  id: number;
  username: string;
  role: string;
}

export interface EmployeeDetail extends Employee {
  account: EmployeeAccount | null;
}

export interface EmployeeCreateRequest {
  full_name: string;
  position: string;
  department_id: number;
  hire_date: string;
  status: string;
}

export interface EmployeeAccountUpsertRequest {
  username: string;
  password: string;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  created_at: string;
}

export interface CourseCreateRequest {
  title: string;
  description: string;
}

export type AssignmentStatus = 'assigned' | 'in_progress' | 'completed';

export interface Assignment {
  id: number;
  employee_id: number;
  employee_name: string;
  course_id: number;
  course_title: string;
  assigned_at: string;
  status: AssignmentStatus;
}

export interface AssignmentCreateRequest {
  employee_id: number;
  course_id: number;
}

export interface TestQuestion {
  id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
}

export interface TestData {
  id: number;
  course_id: number;
  title: string;
  passing_score: number;
  questions: TestQuestion[];
}

export type TestOption = 'a' | 'b' | 'c' | 'd';

export interface TestSubmitRequest {
  answers: {
    question_id: number;
    selected_option: TestOption;
  }[];
}

export interface TestSubmitResponse {
  test_id: number;
  employee_id: number;
  score: number;
  passed: boolean;
  completed_at: string;
}

export interface SummaryReport {
  total_employees: number;
  total_assignments: number;
  completed_assignments: number;
  completion_rate: number;
  average_score: number;
}

export interface EmployeeProgressItem {
  employee_id: number;
  full_name: string;
  department_name: string;
  assigned_courses: number;
  completed_courses: number;
  completion_rate: number;
  average_score: number;
}

export interface DepartmentStatsItem {
  department_id: number;
  department_name: string;
  employees_total: number;
  assignments_total: number;
  completed_total: number;
  completion_rate: number;
  average_score: number;
}

export type UserRole = 'admin' | 'hr' | 'employee';

export const AUTH_STORAGE_KEY = 'mvp_auth_session';

export interface AuthUser {
  id: number;
  username: string;
  role: UserRole;
  employee_id: number | null;
}

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: AuthUser;
}

export interface ApiErrorDetail {
  field?: string;
  issue?: string;
}

export interface ApiErrorPayload {
  code?: string;
  message?: string;
  details?: ApiErrorDetail[];
  request_id?: string;
  timestamp?: string;
}

export interface ApiErrorResponse {
  error?: ApiErrorPayload;
}

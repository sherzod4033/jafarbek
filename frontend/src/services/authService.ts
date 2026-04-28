import { apiClient } from './apiClient';
import {
  AUTH_STORAGE_KEY,
  type AuthSession,
  type AuthUser,
  type LoginRequest,
  type LoginResponse
} from '../types/auth';

function isValidAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<AuthUser>;
  return (
    typeof candidate.id === 'number' &&
    typeof candidate.username === 'string' &&
    (candidate.role === 'admin' || candidate.role === 'hr' || candidate.role === 'employee') &&
    (typeof candidate.employee_id === 'number' || candidate.employee_id === null)
  );
}

function isValidSession(value: unknown): value is AuthSession {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<AuthSession>;
  return (
    typeof candidate.accessToken === 'string' &&
    typeof candidate.tokenType === 'string' &&
    typeof candidate.expiresIn === 'number' &&
    isValidAuthUser(candidate.user)
  );
}

export async function login(payload: LoginRequest): Promise<AuthSession> {
  const data = await apiClient<LoginResponse>('/auth/login', {
    method: 'POST',
    token: null,
    body: JSON.stringify(payload)
  });

  const session: AuthSession = {
    accessToken: data.access_token,
    tokenType: data.token_type,
    expiresIn: data.expires_in,
    user: data.user
  };

  saveSession(session);
  return session;
}

export async function me(): Promise<AuthUser> {
  const user = await apiClient<AuthUser>('/auth/me');
  const currentSession = getSession();

  if (currentSession) {
    saveSession({
      ...currentSession,
      user
    });
  }

  return user;
}

export async function logout(): Promise<void> {
  clearSession();
}

export function saveSession(session: AuthSession): void {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function getSession(): AuthSession | null {
  const sessionValue = localStorage.getItem(AUTH_STORAGE_KEY);

  if (!sessionValue) {
    return null;
  }

  try {
    const parsed = JSON.parse(sessionValue) as unknown;
    if (!isValidSession(parsed)) {
      clearSession();
      return null;
    }

    return parsed;
  } catch {
    clearSession();
    return null;
  }
}

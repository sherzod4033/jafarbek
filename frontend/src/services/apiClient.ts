import {
  AUTH_STORAGE_KEY,
  type ApiErrorPayload,
  type ApiErrorResponse,
  type AuthSession
} from '../types/auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1';

interface RequestOptions extends RequestInit {
  token?: string | null;
}

export class ApiClientError extends Error {
  status: number;
  code?: string;
  details?: ApiErrorPayload;

  constructor(status: number, message: string, errorBody?: ApiErrorResponse) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = errorBody?.error?.code;
    this.details = errorBody?.error;
  }
}

function getStoredToken(): string | null {
  const rawSession = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!rawSession) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawSession) as Partial<AuthSession>;
    return typeof parsed.accessToken === 'string' ? parsed.accessToken : null;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export async function apiClient<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, headers, ...rest } = options;
  const authToken = token !== undefined ? token : getStoredToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers
    }
  });

  const responseContentType = response.headers.get('content-type') ?? '';
  const isJsonResponse = responseContentType.includes('application/json');

  if (!response.ok) {
    const errorBody = isJsonResponse ? ((await response.json()) as ApiErrorResponse) : undefined;
    const errorMessage = errorBody?.error?.message ?? `Request failed with status ${response.status}`;
    throw new ApiClientError(response.status, errorMessage, errorBody);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (!isJsonResponse) {
    return (await response.text()) as T;
  }

  return (await response.json()) as T;
}

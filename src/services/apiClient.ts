/**
 * CELLHUB Centralized API Client
 * - Server-side cookie session management (credentials: 'include')
 * - Automatic CSRF double-submit token injection
 * - Structured response unwrapping
 * - Safe error handling & session expiration interception
 */

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  meta: {
    requestId: string;
    timestamp?: string;
    pagination?: {
      cursor?: string;
      hasMore?: boolean;
      limit?: number;
    };
  };
}

export class ApiError extends Error {
  code: string;
  details?: any[];
  status: number;

  constructor(message: string, code: string, status: number, details?: any[]) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';

function getCsrfTokenFromCookie(): string | null {
  const match = document.cookie.match(/cellhub_csrf=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export interface ApiRequestOptions extends RequestInit {
  skipSessionExpiry?: boolean;
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});

  // Add Request ID
  headers.set('x-request-id', `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  // Inject CSRF token on state-changing requests
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfToken = getCsrfTokenFromCookie();
    if (csrfToken) {
      headers.set('x-csrf-token', csrfToken);
    }
  }

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include', // Strictly required for server-side HttpOnly session cookies
  });

  // Handle No Content
  if (response.status === 204) {
    return null as T;
  }

  let body: any;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  // Handle Unauthorized (Session Expired or Revoked)
  if (response.status === 401) {
    // Only redirect/logout if not skipped and not already on login or auth pages
    if (!options.skipSessionExpiry && typeof window !== 'undefined' && !window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/auth')) {
      window.dispatchEvent(new CustomEvent('cellhub:session-expired'));
    }
    throw new ApiError(body?.error?.message || 'Session expired. Please log in again.', 'UNAUTHORIZED', 401);
  }

  if (!response.ok || (body && body.success === false)) {
    const errorPayload = body?.error || {};
    throw new ApiError(
      errorPayload.message || response.statusText || 'Request failed',
      errorPayload.code || 'HTTP_ERROR',
      response.status,
      errorPayload.details,
    );
  }

  // Unwrap standard payload
  return (body?.data !== undefined ? body.data : body) as T;
}

export const api = {
  get: <T = any>(url: string, options?: RequestInit) => apiRequest<T>(url, { ...options, method: 'GET' }),
  post: <T = any>(url: string, data?: any, options?: RequestInit) =>
    apiRequest<T>(url, {
      ...options,
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
  patch: <T = any>(url: string, data?: any, options?: RequestInit) =>
    apiRequest<T>(url, {
      ...options,
      method: 'PATCH',
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
  delete: <T = any>(url: string, options?: RequestInit) => apiRequest<T>(url, { ...options, method: 'DELETE' }),
};

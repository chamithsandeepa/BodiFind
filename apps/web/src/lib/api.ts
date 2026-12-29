export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || 'http://localhost:4000/api/v1';

export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '') || 'http://localhost:3000';

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public errors?: string[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface FetchOptions extends RequestInit {
  skipRefresh?: boolean;
}

let refreshPromise: Promise<boolean> | null = null;

async function attemptRefresh(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiFetch<T>(
  path: string,
  options: FetchOptions = {},
): Promise<{ data: T; meta?: { page: number; limit: number; total: number; totalPages: number } }> {
  const { skipRefresh, headers, ...rest } = options;
  const isFormData = rest.body instanceof FormData;

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    credentials: 'include',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
  });

  if (
    response.status === 401 &&
    !skipRefresh &&
    typeof window !== 'undefined' &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/register') &&
    !path.startsWith('/auth/refresh')
  ) {
    const refreshed = await attemptRefresh();
    if (refreshed) {
      return apiFetch<T>(path, { ...options, skipRefresh: true });
    }
  }

  let payload: {
    success?: boolean;
    data?: T;
    meta?: { page: number; limit: number; total: number; totalPages: number };
    message?: string;
    errors?: string[];
  } = {};

  try {
    payload = await response.json();
  } catch {
    // Non-JSON response
  }

  if (!response.ok || payload.success === false) {
    throw new ApiError(
      payload.message || `Request failed (${response.status})`,
      response.status,
      payload.errors,
    );
  }

  return { data: payload.data as T, meta: payload.meta };
}

/**
 * Server-side public fetch helper (no cookies, safe for RSC public catalog pages).
 */
export async function serverPublicFetch<T>(
  path: string,
  revalidateSeconds = 60,
): Promise<{
  data: T | null;
  meta?: { page: number; limit: number; total: number; totalPages: number };
  error?: string;
}> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { revalidate: revalidateSeconds },
    });
    if (!res.ok) {
      return { data: null, error: `API returned ${res.status}` };
    }
    const json = (await res.json()) as {
      success: boolean;
      data: T;
      meta?: { page: number; limit: number; total: number; totalPages: number };
    };
    return { data: json.data, meta: json.meta };
  } catch {
    return { data: null, error: 'Unable to reach BodiFind API service.' };
  }
}

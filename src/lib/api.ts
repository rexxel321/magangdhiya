/**
 * API Client — CMS ResponsAIbility
 * Semua request ke backend Golang melewati helper ini.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

type RequestOptions = RequestInit & { auth?: boolean };

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = false, headers = {}, ...rest } = options;

  const merged: HeadersInit = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (auth) {
    const token = getToken();
    if (token) (merged as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, { headers: merged, ...rest });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? 'Request gagal');
  }

  // 204 No Content — tidak ada body
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Helpers ──────────────────────────────────────────────────

export const api = {
  get:    <T>(path: string, auth = false) =>
    request<T>(path, { method: 'GET', auth }),

  post:   <T>(path: string, body: unknown, auth = false) =>
    request<T>(path, { method: 'POST',  body: JSON.stringify(body), auth }),

  put:    <T>(path: string, body: unknown, auth = false) =>
    request<T>(path, { method: 'PUT',   body: JSON.stringify(body), auth }),

  delete: <T>(path: string, auth = false) =>
    request<T>(path, { method: 'DELETE', auth }),
};

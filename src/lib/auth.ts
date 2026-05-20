import { api } from './api';

export interface User {
  id: number;
  name: string;
  email: string;
  role: { id: number; name: string };
}

export interface LoginResponse {
  token: string;
  user: User;
}

/** Simpan token ke localStorage DAN cookie (untuk Next.js middleware) */
function saveToken(token: string, user: User) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  // Cookie dibaca oleh middleware.ts di server-side
  // SameSite=Lax aman untuk same-origin, max-age 24 jam
  document.cookie = `token=${token}; path=/; max-age=86400; SameSite=Lax`;
}

/** Hapus token dari localStorage dan cookie */
function clearToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  // Hapus cookie dengan expire di masa lalu
  document.cookie = 'token=; path=/; max-age=0; SameSite=Lax';
}

export const auth = {
  /** Login — simpan token ke localStorage + cookie */
  async login(email: string, password: string): Promise<User> {
    const data = await api.post<LoginResponse>('/auth/login', { email, password });
    if (typeof window !== 'undefined') {
      saveToken(data.token, data.user);
    }
    return data.user;
  },

  /** Logout — revoke token di backend lalu bersihkan storage */
  async logout(): Promise<void> {
    try {
      await api.post('/admin/auth/logout', {}, true);
    } catch (_) {
      // tetap hapus storage meski request gagal
    }
    if (typeof window !== 'undefined') {
      clearToken();
    }
  },

  /** Ambil user dari localStorage */
  getUser(): User | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  },

  isLoggedIn(): boolean {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem('token');
  },
};

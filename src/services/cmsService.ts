import { api } from '../lib/api';

// ── Types ─────────────────────────────────────────────────────

export interface Program {
  id: number;
  title: string;
  slug: string;
  description: string;
  start_date?: string;
  end_date?: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LandingSection {
  id: number;
  section_key: string;
  title: string;
  subtitle: string;
  content: unknown;
  is_visible: boolean;
  cta_text: string;
  cta_url: string;
  order_index: number;
}

export interface SEOSetting {
  id: number;
  page_name: string;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  og_image_url: string;
  favicon_url: string;
}

export interface ContactMessage {
  id: number;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

// ── Services ──────────────────────────────────────────────────

export const programService = {
  list:    () => api.get<Program[]>('/programs'),
  get:     (slug: string) => api.get<Program>(`/programs/${slug}`),
  listAll: () => api.get<Program[]>('/admin/programs', true),
  create:  (data: Partial<Program>) => api.post<Program>('/admin/programs', data, true),
  update:  (id: number, data: Partial<Program>) => api.put<Program>(`/admin/programs/${id}`, data, true),
  delete:  (id: number) => api.delete(`/admin/programs/${id}`, true),
};

export const landingService = {
  listPublic: () => api.get<LandingSection[]>('/landing'),
  listAll:    () => api.get<LandingSection[]>('/admin/landing', true),
  getSection: (key: string) => api.get<LandingSection>(`/landing/${key}`),
  upsert:     (key: string, data: Partial<LandingSection>) =>
    api.put<LandingSection>(`/admin/landing/${key}`, data, true),
};

export const seoService = {
  get:    (page: string) => api.get<SEOSetting>(`/seo/${page}`),
  upsert: (page: string, data: Partial<SEOSetting>) =>
    api.put<SEOSetting>(`/admin/seo/${page}`, data, true),
};

export const contactService = {
  /** Public: kirim pesan */
  submit: (data: { sender_name: string; sender_email: string; subject: string; message: string }) =>
    api.post<{ message: string }>('/contact', data),
  /** Admin: list semua pesan */
  listAll: () => api.get<ContactMessage[]>('/admin/contacts', true),
  /** Admin: tandai sudah dibaca */
  markRead: (id: number) => api.put(`/admin/contacts/${id}/read`, {}, true),
  /** Admin: hapus pesan */
  delete: (id: number) => api.delete(`/admin/contacts/${id}`, true),
};

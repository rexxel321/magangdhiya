import { api } from '../lib/api';

// ── Types ─────────────────────────────────────────────────────

export interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  status: 'draft' | 'published' | 'archived';
  author?: { id: number; name: string };
  category?: { id: number; name: string; slug: string };
  tags?: { id: number; name: string; slug: string }[];
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface PostInput {
  title: string;
  slug: string;
  content: string;
  category_id?: number;
  status: string;
  tag_ids?: number[];
}

// ── Services ──────────────────────────────────────────────────

export const postService = {
  /** Public: daftar post yang sudah published */
  list: () => api.get<Post[]>('/posts'),

  /** Public: detail post by slug */
  get: (slug: string) => api.get<Post>(`/posts/${slug}`),

  /** Admin: semua post (semua status) */
  listAll: () => api.get<Post[]>('/admin/posts', true),

  /** Admin: buat post baru */
  create: (data: PostInput) => api.post<{ post_id: number }>('/admin/posts', data, true),

  /** Admin: update post */
  update: (id: number, data: PostInput) => api.put(`/admin/posts/${id}`, data, true),

  /** Admin: hapus post */
  delete: (id: number) => api.delete(`/admin/posts/${id}`, true),
};

export const categoryService = {
  list: () => api.get<Category[]>('/categories'),
  create: (data: { name: string; slug: string }) =>
    api.post<Category>('/admin/categories', data, true),
  update: (id: number, data: { name: string; slug: string }) =>
    api.put(`/admin/categories/${id}`, data, true),
  delete: (id: number) => api.delete(`/admin/categories/${id}`, true),
};

export const tagService = {
  list: () => api.get<Tag[]>('/tags'),
  create: (data: { name: string; slug: string }) =>
    api.post<Tag>('/admin/tags', data, true),
  update: (id: number, data: { name: string; slug: string }) =>
    api.put(`/admin/tags/${id}`, data, true),
  delete: (id: number) => api.delete(`/admin/tags/${id}`, true),
};

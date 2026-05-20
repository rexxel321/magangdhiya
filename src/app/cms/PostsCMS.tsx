'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { postService, type Post, type PostInput } from '@/services/postService';
import { categoryService, type Category } from '@/services/postService';

interface Props { onToast: (msg: string, type?: 'success'|'error') => void; }

const EMPTY: PostInput = { title:'', slug:'', content:'', status:'draft', category_id: undefined, tag_ids:[] };

function toSlug(s: string) { return s.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,''); }

export default function PostsCMS({ onToast }: Props) {
  const [posts, setPosts]           = useState<Post[]>([]);
  const [cats, setCats]             = useState<Category[]>([]);
  const [loading, setLoading]       = useState(true);
  const [modal, setModal]           = useState<'create'|'edit'|null>(null);
  const [form, setForm]             = useState<PostInput>(EMPTY);
  const [editId, setEditId]         = useState<number|null>(null);
  const [saving, setSaving]         = useState(false);
  const [deleting, setDeleting]     = useState<number|null>(null);

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([postService.listAll(), categoryService.list()]);
      setPosts(p ?? []);
      setCats(c ?? []);
    } catch { onToast('Gagal memuat posts', 'error'); }
    finally { setLoading(false); }
  }, [onToast]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setForm(EMPTY); setEditId(null); setModal('create'); };
  const openEdit   = (p: Post) => {
    setForm({ title: p.title, slug: p.slug, content: p.content, status: p.status, category_id: p.category_id, tag_ids:[] });
    setEditId(p.id);
    setModal('edit');
  };

  const save = async () => {
    if (!form.title || !form.slug || !form.content) { onToast('Title, slug & content wajib diisi', 'error'); return; }
    setSaving(true);
    try {
      if (modal === 'create') await postService.create(form);
      else if (editId)        await postService.update(editId, form);
      onToast(modal === 'create' ? 'Post berhasil dibuat!' : 'Post berhasil diupdate!');
      setModal(null); load();
    } catch (e: unknown) { onToast(e instanceof Error ? e.message : 'Gagal menyimpan', 'error'); }
    finally { setSaving(false); }
  };

  const remove = async (id: number) => {
    if (!confirm('Hapus post ini?')) return;
    setDeleting(id);
    try { await postService.delete(id); onToast('Post dihapus'); load(); }
    catch { onToast('Gagal menghapus', 'error'); }
    finally { setDeleting(null); }
  };

  const upd = (k: keyof PostInput, v: unknown) => setForm(p => ({ ...p, [k]: v }));

  if (loading) return <div className="spinner" />;

  return (
    <>
      <div className="panel">
        <div className="panelHeader">
          <div>
            <div className="panelTitle">Blog Posts</div>
            <div className="panelSub">{posts.length} post tersedia</div>
          </div>
          <button className="btnPrimary" onClick={openCreate}>+ Tulis Post</button>
        </div>
        <div className="tableWrap">
          <table>
            <thead><tr><th>Title</th><th>Kategori</th><th>Status</th><th>Dibuat</th><th>Aksi</th></tr></thead>
            <tbody>
              {posts.length === 0 ? (
                <tr><td colSpan={5} style={{textAlign:'center',color:'#4b5563',padding:'2rem'}}>Belum ada post. Tulis post pertamamu!</td></tr>
              ) : posts.map(p => (
                <tr key={p.id}>
                  <td style={{maxWidth:'240px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{p.title}</td>
                  <td>{p.category?.name ?? <span style={{color:'#4b5563'}}>—</span>}</td>
                  <td><span className={`badge ${p.status}`}>{p.status}</span></td>
                  <td style={{color:'#6b7280',fontSize:'0.8rem'}}>{new Date(p.created_at).toLocaleDateString('id-ID')}</td>
                  <td><div className="tdActions">
                    <button className="btnSecondary" style={{fontSize:'0.775rem',padding:'0.35rem 0.7rem'}} onClick={() => openEdit(p)}>Edit</button>
                    <button className="btnDanger" disabled={deleting===p.id} onClick={() => remove(p.id)}>{deleting===p.id?'...':'Hapus'}</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modalOverlay" onClick={e => e.target===e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modalHeader">
              <span className="modalTitle">{modal==='create'?'Tulis Post Baru':'Edit Post'}</span>
              <button className="modalClose" onClick={() => setModal(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="modalBody">
              <div className="field">
                <label className="fieldLabel">Title *</label>
                <input className="fieldInput" value={form.title} onChange={e => { upd('title',e.target.value); if(!editId) upd('slug', toSlug(e.target.value)); }} placeholder="Judul post" />
              </div>
              <div className="formRow cols2">
                <div className="field">
                  <label className="fieldLabel">Slug *</label>
                  <input className="fieldInput" value={form.slug} onChange={e => upd('slug', toSlug(e.target.value))} placeholder="url-post-ini" />
                </div>
                <div className="field">
                  <label className="fieldLabel">Status</label>
                  <select className="fieldSelect" value={form.status} onChange={e => upd('status', e.target.value)}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label className="fieldLabel">Kategori</label>
                <select className="fieldSelect" value={form.category_id ?? ''} onChange={e => upd('category_id', e.target.value ? +e.target.value : undefined)}>
                  <option value="">— Tanpa Kategori —</option>
                  {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label className="fieldLabel">Konten *</label>
                <textarea className="fieldTextarea" rows={8} value={form.content} onChange={e => upd('content', e.target.value)} placeholder="Tulis konten post di sini..." />
              </div>
            </div>
            <div className="modalFooter">
              <button className="btnSecondary" onClick={() => setModal(null)}>Batal</button>
              <button className="btnPrimary" onClick={save} disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

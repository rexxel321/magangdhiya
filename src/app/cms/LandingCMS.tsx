'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { landingService, type LandingSection } from '@/services/cmsService';

interface Props { onToast: (msg: string, type?: 'success'|'error') => void; }

export default function LandingCMS({ onToast }: Props) {
  const [sections, setSections] = useState<LandingSection[]>([]);
  const [loading, setLoading]   = useState(true);
  const [editing, setEditing]   = useState<LandingSection | null>(null);
  const [saving, setSaving]     = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await landingService.listAll();
      setSections(data ?? []);
    } catch { onToast('Gagal memuat sections', 'error'); }
    finally { setLoading(false); }
  }, [onToast]);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await landingService.upsert(editing.section_key, editing);
      onToast('Section berhasil disimpan!');
      setEditing(null);
      load();
    } catch { onToast('Gagal menyimpan', 'error'); }
    finally { setSaving(false); }
  };

  const update = (field: keyof LandingSection, value: unknown) =>
    setEditing(prev => prev ? { ...prev, [field]: value } : prev);

  if (loading) return <div className="spinner" />;

  return (
    <>
      <div className="panel">
        <div className="panelHeader">
          <div>
            <div className="panelTitle">Landing Page Sections</div>
            <div className="panelSub">Edit konten yang tampil di halaman utama website</div>
          </div>
        </div>
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Section Key</th><th>Title</th><th>Status</th><th>Order</th><th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sections.length === 0 ? (
                <tr><td colSpan={5} style={{textAlign:'center',color:'#4b5563',padding:'2rem'}}>
                  Belum ada section. Tambah lewat tombol Edit.
                </td></tr>
              ) : sections.map(s => (
                <tr key={s.section_key}>
                  <td><code style={{background:'rgba(157,80,187,0.1)',color:'#c084fc',padding:'0.2rem 0.5rem',borderRadius:'5px',fontSize:'0.8rem'}}>{s.section_key}</code></td>
                  <td>{s.title || <span style={{color:'#4b5563'}}>—</span>}</td>
                  <td><span className={`badge ${s.is_visible ? 'visible' : 'hidden'}`}>{s.is_visible ? 'Visible' : 'Hidden'}</span></td>
                  <td>{s.order_index}</td>
                  <td>
                    <button className="btnSecondary" style={{fontSize:'0.8rem',padding:'0.375rem 0.75rem'}} onClick={() => setEditing({...s})}>
                      ✏️ Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Add Section */}
      <div className="panel" style={{marginTop:'1rem'}}>
        <div className="panelHeader">
          <div className="panelTitle">Tambah / Edit Section Baru</div>
        </div>
        <div className="panelBody">
          <p style={{color:'#6b7280',fontSize:'0.875rem',marginBottom:'1rem'}}>
            Klik tombol <strong style={{color:'#c084fc'}}>✏️ Edit</strong> pada tabel di atas untuk mengedit section yang ada, atau isi form berikut untuk membuat section baru.
          </p>
          <div className="formRow cols2">
            <div className="field">
              <label className="fieldLabel">Section Key</label>
              <input className="fieldInput" placeholder="hero / about / stats / footer" 
                onChange={e => setEditing(prev => ({...(prev ?? {} as LandingSection), section_key: e.target.value}))} />
            </div>
            <div className="field">
              <label className="fieldLabel">Title</label>
              <input className="fieldInput" placeholder="Judul section"
                onChange={e => setEditing(prev => ({...(prev ?? {} as LandingSection), title: e.target.value}))} />
            </div>
          </div>
          <button className="btnPrimary" style={{marginTop:'1rem'}} onClick={() => editing && setEditing(editing)}>
            Buka Editor
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="modalOverlay" onClick={e => e.target === e.currentTarget && setEditing(null)}>
          <div className="modal">
            <div className="modalHeader">
              <span className="modalTitle">Edit Section: <code style={{color:'#c084fc'}}>{editing.section_key || 'Baru'}</code></span>
              <button className="modalClose" onClick={() => setEditing(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="modalBody">
              <div className="formRow cols2">
                <div className="field">
                  <label className="fieldLabel">Section Key</label>
                  <input className="fieldInput" value={editing.section_key ?? ''} onChange={e => update('section_key', e.target.value)} />
                </div>
                <div className="field">
                  <label className="fieldLabel">Order Index</label>
                  <input className="fieldInput" type="number" value={editing.order_index ?? 0} onChange={e => update('order_index', +e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label className="fieldLabel">Title</label>
                <input className="fieldInput" value={editing.title ?? ''} onChange={e => update('title', e.target.value)} placeholder="Judul section" />
              </div>
              <div className="field">
                <label className="fieldLabel">Subtitle</label>
                <textarea className="fieldTextarea" rows={2} value={editing.subtitle ?? ''} onChange={e => update('subtitle', e.target.value)} placeholder="Deskripsi pendek" />
              </div>
              <div className="field">
                <label className="fieldLabel">CTA Text</label>
                <input className="fieldInput" value={editing.cta_text ?? ''} onChange={e => update('cta_text', e.target.value)} placeholder="Teks tombol" />
              </div>
              <div className="field">
                <label className="fieldLabel">CTA URL</label>
                <input className="fieldInput" value={editing.cta_url ?? ''} onChange={e => update('cta_url', e.target.value)} placeholder="https://..." />
              </div>
              <div className="toggleRow">
                <span className="toggleLabel">Tampilkan section ini di website</span>
                <label className="toggle">
                  <input type="checkbox" checked={editing.is_visible ?? true} onChange={e => update('is_visible', e.target.checked)} />
                  <span className="toggleSlider" />
                </label>
              </div>
            </div>
            <div className="modalFooter">
              <button className="btnSecondary" onClick={() => setEditing(null)}>Batal</button>
              <button className="btnPrimary" onClick={save} disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { programService, type Program } from '@/services/cmsService';

interface Props { onToast: (msg: string, type?: 'success'|'error') => void; }

function toSlug(s: string) { return s.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,''); }

const EMPTY: Partial<Program> = { title:'', slug:'', description:'', status:'upcoming', is_active: true };

export default function ProgramsCMS({ onToast }: Props) {
  const [programs, setPrograms]   = useState<Program[]>([]);
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState<'create'|'edit'|null>(null);
  const [form, setForm]           = useState<Partial<Program>>(EMPTY);
  const [editId, setEditId]       = useState<number|null>(null);
  const [saving, setSaving]       = useState(false);

  const load = useCallback(async () => {
    try { setPrograms((await programService.listAll()) ?? []); }
    catch { onToast('Gagal memuat programs', 'error'); }
    finally { setLoading(false); }
  }, [onToast]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setForm(EMPTY); setEditId(null); setModal('create'); };
  const openEdit   = (p: Program) => { setForm({...p}); setEditId(p.id); setModal('edit'); };

  const save = async () => {
    if (!form.title || !form.slug) { onToast('Title & slug wajib diisi', 'error'); return; }
    setSaving(true);
    try {
      if (modal === 'create') await programService.create(form);
      else if (editId)        await programService.update(editId, form);
      onToast(modal === 'create' ? 'Program berhasil dibuat!' : 'Program diupdate!');
      setModal(null); load();
    } catch (e: unknown) { onToast(e instanceof Error ? e.message : 'Gagal menyimpan', 'error'); }
    finally { setSaving(false); }
  };

  const remove = async (id: number) => {
    if (!confirm('Hapus program ini?')) return;
    try { await programService.delete(id); onToast('Program dihapus'); load(); }
    catch { onToast('Gagal menghapus', 'error'); }
  };

  const upd = (k: keyof Program, v: unknown) => setForm(p => ({...p, [k]: v}));

  if (loading) return <div className="spinner" />;

  return (
    <>
      <div className="panel">
        <div className="panelHeader">
          <div>
            <div className="panelTitle">Programs & Bootcamp</div>
            <div className="panelSub">{programs.length} program terdaftar</div>
          </div>
          <button className="btnPrimary" onClick={openCreate}>+ Tambah Program</button>
        </div>
        <div className="tableWrap">
          <table>
            <thead><tr><th>Title</th><th>Status</th><th>Mulai</th><th>Selesai</th><th>Aktif</th><th>Aksi</th></tr></thead>
            <tbody>
              {programs.length === 0 ? (
                <tr><td colSpan={6} style={{textAlign:'center',color:'#4b5563',padding:'2rem'}}>Belum ada program.</td></tr>
              ) : programs.map(p => (
                <tr key={p.id}>
                  <td style={{fontWeight:500}}>{p.title}</td>
                  <td><span className={`badge ${p.status}`}>{p.status}</span></td>
                  <td style={{color:'#6b7280',fontSize:'0.8rem'}}>{p.start_date ? new Date(p.start_date).toLocaleDateString('id-ID') : '—'}</td>
                  <td style={{color:'#6b7280',fontSize:'0.8rem'}}>{p.end_date   ? new Date(p.end_date).toLocaleDateString('id-ID')   : '—'}</td>
                  <td><span className={`badge ${p.is_active ? 'visible' : 'hidden'}`}>{p.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                  <td><div className="tdActions">
                    <button className="btnSecondary" style={{fontSize:'0.775rem',padding:'0.35rem 0.7rem'}} onClick={() => openEdit(p)}>Edit</button>
                    <button className="btnDanger" onClick={() => remove(p.id)}>Hapus</button>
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
              <span className="modalTitle">{modal==='create'?'Tambah Program':'Edit Program'}</span>
              <button className="modalClose" onClick={() => setModal(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="modalBody">
              <div className="field">
                <label className="fieldLabel">Title *</label>
                <input className="fieldInput" value={form.title??''} onChange={e => { upd('title',e.target.value); if(!editId) upd('slug',toSlug(e.target.value)); }} placeholder="Nama program" />
              </div>
              <div className="formRow cols2">
                <div className="field">
                  <label className="fieldLabel">Slug *</label>
                  <input className="fieldInput" value={form.slug??''} onChange={e => upd('slug', toSlug(e.target.value))} placeholder="nama-program" />
                </div>
                <div className="field">
                  <label className="fieldLabel">Status</label>
                  <select className="fieldSelect" value={form.status??'upcoming'} onChange={e => upd('status', e.target.value)}>
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="formRow cols2">
                <div className="field">
                  <label className="fieldLabel">Tanggal Mulai</label>
                  <input className="fieldInput" type="date" value={(form.start_date as string)?.slice(0,10)??''} onChange={e => upd('start_date', e.target.value)} />
                </div>
                <div className="field">
                  <label className="fieldLabel">Tanggal Selesai</label>
                  <input className="fieldInput" type="date" value={(form.end_date as string)?.slice(0,10)??''} onChange={e => upd('end_date', e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label className="fieldLabel">Deskripsi</label>
                <textarea className="fieldTextarea" rows={4} value={form.description??''} onChange={e => upd('description', e.target.value)} placeholder="Deskripsi program..." />
              </div>
              <div className="toggleRow">
                <span className="toggleLabel">Program aktif (tampil di website)</span>
                <label className="toggle">
                  <input type="checkbox" checked={form.is_active??true} onChange={e => upd('is_active', e.target.checked)} />
                  <span className="toggleSlider" />
                </label>
              </div>
            </div>
            <div className="modalFooter">
              <button className="btnSecondary" onClick={() => setModal(null)}>Batal</button>
              <button className="btnPrimary" onClick={save} disabled={saving}>{saving?'Menyimpan...':'Simpan'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

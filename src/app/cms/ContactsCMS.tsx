'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { contactService, type ContactMessage } from '@/services/cmsService';

interface Props { onToast: (msg: string, type?: 'success'|'error') => void; }

export default function ContactsCMS({ onToast }: Props) {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState<ContactMessage | null>(null);

  const load = useCallback(async () => {
    try { setMessages((await contactService.listAll()) ?? []); }
    catch { onToast('Gagal memuat pesan', 'error'); }
    finally { setLoading(false); }
  }, [onToast]);

  useEffect(() => { load(); }, [load]);

  const markRead = async (id: number) => {
    try {
      await contactService.markRead(id);
      setMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: true } : m));
      if (selected?.id === id) setSelected(prev => prev ? { ...prev, is_read: true } : null);
      onToast('Ditandai sudah dibaca');
    } catch { onToast('Gagal update status', 'error'); }
  };

  const remove = async (id: number) => {
    if (!confirm('Hapus pesan ini?')) return;
    try {
      await contactService.delete(id);
      onToast('Pesan dihapus');
      setSelected(null);
      load();
    } catch { onToast('Gagal menghapus', 'error'); }
  };

  const unreadCount = messages.filter(m => !m.is_read).length;

  if (loading) return <div className="spinner" />;

  return (
    <>
      {/* Stats */}
      <div className="statsRow">
        <div className="statCard">
          <div className="statIcon purple">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <div><div className="statNum">{messages.length}</div><div className="statLbl">Total Pesan</div></div>
        </div>
        <div className="statCard">
          <div className="statIcon orange">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
          <div><div className="statNum">{unreadCount}</div><div className="statLbl">Belum Dibaca</div></div>
        </div>
        <div className="statCard">
          <div className="statIcon green">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <div><div className="statNum">{messages.length - unreadCount}</div><div className="statLbl">Sudah Dibaca</div></div>
        </div>
      </div>

      <div className="panel">
        <div className="panelHeader">
          <div>
            <div className="panelTitle">Pesan Masuk</div>
            <div className="panelSub">Dari form Contact Us di website</div>
          </div>
          {unreadCount > 0 && (
            <span style={{background:'rgba(239,68,68,0.15)',color:'#fca5a5',border:'1px solid rgba(239,68,68,0.3)',padding:'0.25rem 0.75rem',borderRadius:'100px',fontSize:'0.75rem',fontWeight:700}}>
              {unreadCount} belum dibaca
            </span>
          )}
        </div>
        <div className="tableWrap">
          <table>
            <thead><tr><th>Pengirim</th><th>Email</th><th>Subject</th><th>Waktu</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {messages.length === 0 ? (
                <tr><td colSpan={6} style={{textAlign:'center',color:'#4b5563',padding:'2.5rem'}}>Belum ada pesan masuk.</td></tr>
              ) : messages.map(m => (
                <tr key={m.id} style={{opacity: m.is_read ? 0.65 : 1}}>
                  <td style={{fontWeight: m.is_read ? 400 : 600}}>{m.sender_name}</td>
                  <td style={{color:'#6b7280',fontSize:'0.8rem'}}>{m.sender_email}</td>
                  <td style={{maxWidth:'200px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{m.subject}</td>
                  <td style={{color:'#6b7280',fontSize:'0.8rem'}}>{new Date(m.created_at).toLocaleDateString('id-ID')}</td>
                  <td><span className={`badge ${m.is_read ? 'read' : 'unread'}`}>{m.is_read ? 'Dibaca' : 'Baru'}</span></td>
                  <td><div className="tdActions">
                    <button className="btnSecondary" style={{fontSize:'0.775rem',padding:'0.35rem 0.7rem'}} onClick={() => setSelected(m)}>Lihat</button>
                    {!m.is_read && <button className="btnSuccess" onClick={() => markRead(m.id)}>✓</button>}
                    <button className="btnDanger" onClick={() => remove(m.id)}>Hapus</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="modalOverlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal">
            <div className="modalHeader">
              <div>
                <div className="modalTitle">{selected.subject}</div>
                <div style={{fontSize:'0.75rem',color:'#6b7280',marginTop:'0.2rem'}}>
                  Dari: <strong style={{color:'#d1d5db'}}>{selected.sender_name}</strong> · {selected.sender_email}
                </div>
              </div>
              <button className="modalClose" onClick={() => setSelected(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="modalBody">
              <div style={{background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'10px',padding:'1rem',lineHeight:1.7,color:'#d1d5db',fontSize:'0.9rem',whiteSpace:'pre-wrap'}}>
                {selected.message}
              </div>
              <div style={{display:'flex',gap:'0.5rem',alignItems:'center',fontSize:'0.8rem',color:'#6b7280'}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                {new Date(selected.created_at).toLocaleString('id-ID')}
                <span className={`badge ${selected.is_read ? 'read' : 'unread'}`} style={{marginLeft:'auto'}}>{selected.is_read ? 'Sudah Dibaca' : 'Belum Dibaca'}</span>
              </div>
            </div>
            <div className="modalFooter">
              <button className="btnDanger" onClick={() => remove(selected.id)}>Hapus Pesan</button>
              {!selected.is_read && <button className="btnSuccess" onClick={() => markRead(selected.id)}>✓ Tandai Dibaca</button>}
              <button className="btnSecondary" onClick={() => setSelected(null)}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

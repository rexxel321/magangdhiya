'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/auth';
import LandingCMS   from './LandingCMS';
import PostsCMS     from './PostsCMS';
import ProgramsCMS  from './ProgramsCMS';
import ContactsCMS  from './ContactsCMS';
import './cms.css';

// ── Icon helpers ──────────────────────────────────────────────
const Icon = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

// ── Nav items config ──────────────────────────────────────────
type Section = 'overview' | 'landing' | 'posts' | 'programs' | 'contacts';

interface NavItem { id: Section; label: string; iconD: string; badge?: number }

// ── Toast ─────────────────────────────────────────────────────
interface ToastState { msg: string; type: 'success' | 'error' }

export default function CMSPage() {
  const router = useRouter();
  const [active, setActive]       = useState<Section>('overview');
  const [toast, setToast]         = useState<ToastState | null>(null);
  const [user, setUser]           = useState<ReturnType<typeof auth.getUser>>(null);

  useEffect(() => {
    const u = auth.getUser();
    if (!u) { router.push('/login'); return; }
    setUser(u);
  }, [router]);

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleLogout = async () => {
    await auth.logout();
    router.push('/login');
  };

  const navItems: NavItem[] = [
    { id: 'overview',  label: 'Overview',      iconD: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' },
    { id: 'landing',   label: 'Landing Page',  iconD: 'M4 5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm0 8a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm12 0a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1z' },
    { id: 'posts',     label: 'Blog Posts',    iconD: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8' },
    { id: 'programs',  label: 'Programs',      iconD: 'M22 10v6M2 10l10-5 10 5-10 5z' },
    { id: 'contacts',  label: 'Pesan Masuk',   iconD: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' },
  ];

  const headerTitles: Record<Section, { title: string; sub: string }> = {
    overview:  { title: 'Overview',              sub: 'Selamat datang di CMS Dashboard' },
    landing:   { title: 'Landing Page Editor',   sub: 'Kelola konten dan section halaman utama website' },
    posts:     { title: 'Blog Posts',            sub: 'Buat, edit, dan hapus artikel blog' },
    programs:  { title: 'Programs & Bootcamp',   sub: 'Kelola program dan jadwal bootcamp' },
    contacts:  { title: 'Pesan Masuk',           sub: 'Baca dan kelola pesan dari pengunjung website' },
  };

  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) ?? 'AD';

  return (
    <div className="cmsLayout">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebarLogo">
          <div className="sidebarLogoIcon" />
          <div>
            <div className="sidebarLogoText">Respons<span>AI</span>bility</div>
            <div className="sidebarBadge">CMS Admin</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="sidebarNav">
          <div className="navSection">Menu</div>
          {navItems.map(item => (
            <button
              key={item.id}
              className={`navItem ${active === item.id ? 'active' : ''}`}
              onClick={() => setActive(item.id)}
            >
              <svg className="navIcon" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={item.iconD} />
              </svg>
              {item.label}
              {item.badge ? <span className="navBadge">{item.badge}</span> : null}
            </button>
          ))}

          <div className="navSection" style={{ marginTop: '0.5rem' }}>Akun</div>
          <button className="navItem" onClick={() => router.push('/dashboard')}>
            <svg className="navIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
            </svg>
            Dashboard Utama
          </button>
        </nav>

        {/* User profile */}
        <div className="sidebarUser">
          <div className="userCard">
            <div className="userAvatar">{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="userName" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name ?? 'Admin'}
              </div>
              <div className="userRole">{user?.role?.name ?? 'Admin'}</div>
            </div>
            <button className="logoutBtn" onClick={handleLogout} title="Logout">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="cmsMain">
        {/* Header */}
        <header className="cmsHeader">
          <div>
            <div className="cmsHeaderTitle">{headerTitles[active].title}</div>
            <div className="cmsHeaderSub">{headerTitles[active].sub}</div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 8px #34d399' }} />
            <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>Backend Connected</span>
          </div>
        </header>

        {/* Content */}
        <div className="cmsContent">
          {active === 'overview'  && <Overview setActive={setActive} />}
          {active === 'landing'   && <LandingCMS  onToast={showToast} />}
          {active === 'posts'     && <PostsCMS    onToast={showToast} />}
          {active === 'programs'  && <ProgramsCMS onToast={showToast} />}
          {active === 'contacts'  && <ContactsCMS onToast={showToast} />}
        </div>
      </main>

      {/* ── Toast ── */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === 'success' ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          )}
          {toast.msg}
        </div>
      )}
    </div>
  );
}

// ── Overview Section ──────────────────────────────────────────
function Overview({ setActive }: { setActive: (s: Section) => void }) {
  const cards = [
    {
      id: 'landing' as Section,
      icon: 'M4 5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm0 8a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm12 0a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1z',
      color: '#c084fc', bg: 'rgba(157,80,187,0.12)',
      title: 'Landing Page',
      desc: 'Edit hero section, tagline, CTA, dan semua konten halaman utama website.',
      cta: 'Edit Konten →',
    },
    {
      id: 'posts' as Section,
      icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8',
      color: '#38bdf8', bg: 'rgba(56,189,248,0.12)',
      title: 'Blog Posts',
      desc: 'Tulis artikel baru, edit konten yang ada, atur status published/draft.',
      cta: 'Kelola Posts →',
    },
    {
      id: 'programs' as Section,
      icon: 'M22 10v6M2 10l10-5 10 5-10 5z',
      color: '#34d399', bg: 'rgba(52,211,153,0.12)',
      title: 'Programs',
      desc: 'Tambah program bootcamp baru, atur tanggal, status, dan deskripsi.',
      cta: 'Kelola Programs →',
    },
    {
      id: 'contacts' as Section,
      icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
      color: '#fb923c', bg: 'rgba(251,146,60,0.12)',
      title: 'Pesan Masuk',
      desc: 'Baca pesan dari pengunjung yang mengisi form Contact Us di website.',
      cta: 'Lihat Pesan →',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Welcome banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(82,39,255,0.2) 0%, rgba(157,80,187,0.15) 100%)',
        border: '1px solid rgba(157,80,187,0.25)',
        borderRadius: '16px', padding: '1.75rem 2rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem',
      }}>
        <div>
          <div style={{ fontSize: '1.375rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.4rem' }}>
            Selamat datang di <span style={{ background: 'linear-gradient(135deg,#9d50bb,#FF9FFC)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>CMS Admin</span> 👋
          </div>
          <p style={{ color: '#6b7280', fontSize: '0.9rem', maxWidth: '480px', lineHeight: 1.6 }}>
            Dari sini kamu bisa mengelola seluruh konten website ResponsAIbility — 
            mulai dari landing page, artikel blog, program bootcamp, hingga pesan dari pengunjung.
          </p>
        </div>
        <div style={{ opacity: 0.3, flexShrink: 0 }}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#c084fc" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
          </svg>
        </div>
      </div>

      {/* Quick access cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
        {cards.map(card => (
          <button
            key={card.id}
            onClick={() => setActive(card.id)}
            style={{
              background: 'rgba(255,255,255,0.025)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '14px', padding: '1.5rem',
              textAlign: 'left', cursor: 'pointer',
              transition: 'border-color 0.2s, transform 0.2s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(157,80,187,0.35)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.07)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
          >
            <div style={{ width: 40, height: 40, borderRadius: '11px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', color: card.color }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={card.icon} />
              </svg>
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: '0.4rem', color: '#f1f5f9' }}>{card.title}</div>
            <div style={{ fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.6, marginBottom: '1rem' }}>{card.desc}</div>
            <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: card.color }}>{card.cta}</div>
          </button>
        ))}
      </div>

      {/* Quick tips */}
      <div className="panel">
        <div className="panelHeader"><div className="panelTitle">💡 Cara Penggunaan</div></div>
        <div className="panelBody">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            {[
              { step: '1', text: 'Pilih menu di sidebar kiri sesuai konten yang ingin diedit' },
              { step: '2', text: 'Klik tombol Edit atau "+ Tambah" untuk membuka form editor' },
              { step: '3', text: 'Isi dan simpan perubahan — otomatis tersimpan ke database' },
              { step: '4', text: 'Cek website utama untuk melihat perubahan yang sudah disimpan' },
            ].map(t => (
              <div key={t.step} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(157,80,187,0.2)', border: '1px solid rgba(157,80,187,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, color: '#c084fc', flexShrink: 0 }}>
                  {t.step}
                </div>
                <p style={{ fontSize: '0.8375rem', color: '#9ca3af', lineHeight: 1.6 }}>{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

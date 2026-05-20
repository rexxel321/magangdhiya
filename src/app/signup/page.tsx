'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/auth';
import '../login/login.css';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd]   = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api'}/auth/register`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, role_id: 3 }),
        }
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Registrasi gagal' }));
        throw new Error(err.error);
      }

      setSuccess('Akun berhasil dibuat! Mengalihkan ke dashboard...');
      await auth.login(email, password);
      setTimeout(() => router.push('/dashboard'), 1200);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registrasi gagal, coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="authPage">
      {/* ── Brand Panel (Desktop Left) ── */}
      <div className="brandPanel">
        <div className="brandOrb1" />
        <div className="brandOrb2" />
        <div className="brandOrb3" />
        <div className="brandGrid" />

        {/* Logo */}
        <div className="brandLogo">
          <div className="brandLogoIcon" />
          <span className="brandLogoText">
            Respons<span>AI</span>bility
          </span>
        </div>

        {/* Center content */}
        <div className="brandCenter">
          <div className="brandBadge">
            <span className="brandBadgeDot" />
            <span className="brandBadgeText">Bergabung Sekarang</span>
          </div>
          <h2 className="brandHeadline">
            Mulai Perjalanan<br />
            <em>AI Education</em><br />
            Kamu
          </h2>
          <p className="brandDesc">
            Daftar dan jadilah bagian dari komunitas yang membangun
            dunia lebih melek AI — secara etis, inklusif, dan berkelanjutan.
          </p>
          <div className="brandFeatures">
            {[
              'Akses ke semua materi gratis',
              'Bergabung dengan 50K+ pelajar',
              'Sertifikat digital terverifikasi',
              'Komunitas & forum aktif',
            ].map((f) => (
              <div className="brandFeatureItem" key={f}>
                <div className="brandFeatureCheck">✓</div>
                <span className="brandFeatureText">{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="brandStats">
          {[
            { num: '50K+', label: 'Pelajar' },
            { num: '100+', label: 'Negara' },
            { num: 'SDG 4', label: 'Misi Kami' },
          ].map((s) => (
            <div className="brandStat" key={s.label}>
              <div className="brandStatNum">{s.num}</div>
              <div className="brandStatLabel">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Form Panel (Right) ── */}
      <div className="formPanel">
        <div className="formInner">
          {/* Mobile logo */}
          <div className="mobileLogo">
            <div className="mobileLogoIcon" />
            <span className="mobileLogoText">
              Respons<span>AI</span>bility
            </span>
          </div>

          <div className="formHeader">
            <h1 className="formTitle">Buat Akun Baru 🚀</h1>
            <p className="formSubtitle">Isi data di bawah untuk mulai belajar</p>
          </div>

          {/* Feedback banners */}
          {error && (
            <div className="errorBanner">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
            </div>
          )}
          {success && (
            <div className="successBanner">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Full Name */}
            <div className="formGroup">
              <label className="label" htmlFor="name">Nama Lengkap</label>
              <div className="inputWrapper">
                <svg className="inputIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                <input
                  id="name" type="text" className="input"
                  placeholder="Nama kamu"
                  value={name} onChange={(e) => setName(e.target.value)}
                  autoComplete="name" required
                />
              </div>
            </div>

            {/* Email */}
            <div className="formGroup">
              <label className="label" htmlFor="email">Email</label>
              <div className="inputWrapper">
                <svg className="inputIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2"/>
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                </svg>
                <input
                  id="email" type="email" className="input"
                  placeholder="hello@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email" required
                />
              </div>
            </div>

            {/* Password */}
            <div className="formGroup">
              <label className="label" htmlFor="password">Password</label>
              <div className="inputWrapper">
                <svg className="inputIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  id="password" type={showPwd ? 'text' : 'password'} className="input"
                  placeholder="Min. 8 karakter"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password" required minLength={8}
                />
                <button type="button" className="togglePassword" onClick={() => setShowPwd(!showPwd)} aria-label="Toggle password">
                  {showPwd ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
            </div>

            <button type="submit" className="submitBtn" style={{ marginTop: '0.75rem' }} disabled={isLoading}>
              {isLoading && <span className="btnSpinner" />}
              {isLoading ? 'Membuat akun...' : 'Buat Akun Sekarang'}
            </button>

            <p style={{ fontSize: '0.75rem', color: '#374151', textAlign: 'center', marginTop: '0.875rem' }}>
              Dengan mendaftar, kamu setuju dengan{' '}
              <Link href="#" style={{ color: '#7c3aed' }}>Syarat &amp; Ketentuan</Link>
            </p>
          </form>

          <div className="divider">
            <div className="dividerLine" />
            <span className="dividerText">Sudah punya akun?</span>
            <div className="dividerLine" />
          </div>

          <p className="footerText">
            <Link href="/login" className="footerLink">← Masuk di sini</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

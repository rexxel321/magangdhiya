'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/auth';
import './login.css';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd]   = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]       = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await auth.login(email, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login gagal, coba lagi.');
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
            <span className="brandBadgeText">AI-Powered CMS</span>
          </div>
          <h2 className="brandHeadline">
            Manage Content<br />
            with <em>Intelligence</em>
          </h2>
          <p className="brandDesc">
            Platform CMS modern untuk mengelola konten, program, dan landing page
            ResponsAIbility secara efisien dan aman.
          </p>
          <div className="brandFeatures">
            {[
              'Manajemen Blog & Artikel',
              'Kelola Program & Bootcamp',
              'Landing Page Dinamis',
              'Sistem Peran & Izin (RBAC)',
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
            { num: '100+', label: 'Countries' },
            { num: '50K+', label: 'Students' },
            { num: '95%',  label: 'Satisfaction' },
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
            <h1 className="formTitle">Selamat Datang 👋</h1>
            <p className="formSubtitle">Masuk ke akun kamu untuk melanjutkan</p>
          </div>

          {/* Error */}
          {error && (
            <div className="errorBanner">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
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
                  placeholder="Masukkan password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password" required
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

            <Link href="#" className="forgotPassword">Lupa password?</Link>

            <button type="submit" className="submitBtn" disabled={isLoading}>
              {isLoading && <span className="btnSpinner" />}
              {isLoading ? 'Masuk...' : 'Masuk ke Dashboard'}
            </button>
          </form>

          <div className="divider">
            <div className="dividerLine" />
            <span className="dividerText">Belum punya akun?</span>
            <div className="dividerLine" />
          </div>

          <p className="footerText">
            <Link href="/signup" className="footerLink">Daftar sekarang →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

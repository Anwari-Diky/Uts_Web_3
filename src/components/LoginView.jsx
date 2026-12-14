import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import {
  Server,
  Lock,
  User,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  RefreshCw,
  Monitor,
  BarChart3,
  ShieldCheck,
  MapPin,
  Sparkles
} from 'lucide-react';

export const LoginView = () => {
  const { login, authError, setAuthError } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Branding state (tersambung dengan database system_settings / profil lembaga)
  const [branding, setBranding] = useState({
    app_title: 'SPK Periferal',
    institution_name: 'Ponpes Al Ihsan Baron',
    logo_url: null,
    login_bg_url: null,
  });
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);
  const [bgLoadFailed, setBgLoadFailed] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchBranding = async () => {
      try {
        const res = await fetch('/api/v1/settings/public-branding');
        if (res.ok) {
          const json = await res.json();
          if (json?.data && isMounted) {
            setBranding({
              app_title: json.data.app_title || 'SPK Periferal',
              institution_name: json.data.institution_name || 'Ponpes Al Ihsan Baron',
              logo_url: json.data.logo_url || null,
              login_bg_url: json.data.login_bg_url || null,
            });
            setLogoLoadFailed(false);
            setBgLoadFailed(false);
          }
        }
      } catch (err) {
        // Fallback to default branding
      }
    };

    fetchBranding();

    const handleBrandingUpdate = (e) => {
      if (e.detail) {
        setBranding((prev) => ({ ...prev, ...e.detail }));
        setLogoLoadFailed(false);
        setBgLoadFailed(false);
      } else {
        fetchBranding();
      }
    };
    window.addEventListener('app-branding-updated', handleBrandingUpdate);

    return () => {
      isMounted = false;
      window.removeEventListener('app-branding-updated', handleBrandingUpdate);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanUser = username.trim();
    if (!cleanUser && !password) {
      setAuthError('Nama pengguna/email dan kata sandi wajib diisi.');
      return;
    }
    if (!cleanUser) {
      setAuthError('Nama pengguna atau email wajib diisi.');
      return;
    }
    if (!password) {
      setAuthError('Kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    await login(cleanUser, password);
    setSubmitting(false);
  };

  return (
    <div className="login-split-root">
      {/* ============================================================== */}
      {/* PANEL KIRI: INFORMASI LABORATORIUM KOMPUTER & SISTEM SPK       */}
      {/* ============================================================== */}
      <div className="login-info-panel">
        {/* Custom Background Image from System Settings (Responsive Cover) */}
        {branding.login_bg_url && !bgLoadFailed && (
          <>
            <img
              src={branding.login_bg_url}
              alt="Latar Belakang Laboratorium"
              onError={() => setBgLoadFailed(true)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                zIndex: 0,
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(145deg, rgba(11, 20, 55, 0.84) 0%, rgba(23, 37, 84, 0.78) 55%, rgba(30, 58, 138, 0.82) 100%)',
                zIndex: 0,
                pointerEvents: 'none',
              }}
            />
          </>
        )}

        {/* Ambient Animated Orbs & Subtle Grid */}
        <div
          style={{
            position: 'absolute',
            top: '-90px',
            right: '-70px',
            width: '320px',
            height: '320px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(34, 211, 238, 0.22) 0%, rgba(34, 211, 238, 0) 70%)',
            animation: 'floatOrb 9s ease-in-out infinite',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-110px',
            left: '-80px',
            width: '360px',
            height: '360px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(59, 130, 246, 0.28) 0%, rgba(59, 130, 246, 0) 70%)',
            animation: 'floatOrbReverse 11s ease-in-out infinite',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            opacity: 0.45,
            pointerEvents: 'none',
          }}
        />

        {/* Top Identity Header */}
        <div className="login-info-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '26px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '15px',
                backgroundColor: branding.logo_url && !logoLoadFailed ? '#FFFFFF' : 'rgba(15, 23, 42, 0.65)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1.5px solid rgba(34, 211, 238, 0.5)',
                boxShadow: '0 8px 24px rgba(34, 211, 238, 0.22)',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              {branding.logo_url && !logoLoadFailed ? (
                <img
                  src={branding.logo_url}
                  alt="Logo Lembaga"
                  onError={() => setLogoLoadFailed(true)}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '5px' }}
                />
              ) : (
                <Server size={28} color="#22D3EE" />
              )}
            </div>

            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: 'rgba(34, 211, 238, 0.14)',
                  border: '1px solid rgba(34, 211, 238, 0.35)',
                  borderRadius: '20px',
                  padding: '3px 10px',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#67E8F9',
                  marginBottom: '6px',
                }}
              >
                <span
                  className="anim-pulse-dot"
                  style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#22D3EE' }}
                />
                Laboratorium Komputer Aktif
              </div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#E2E8F0' }}>
                {branding.institution_name || 'Ponpes Al Ihsan Baron'}
              </div>
            </div>
          </div>

          <h1
            style={{
              fontSize: 'clamp(22px, 2.5vw, 30px)',
              fontWeight: 800,
              lineHeight: 1.25,
              letterSpacing: '-0.02em',
              margin: '0 0 12px 0',
              color: '#FFFFFF',
            }}
          >
            {branding.app_title || 'SPK Periferal'}{' '}
            <span style={{ color: '#22D3EE' }}>Lab Komputer</span>
          </h1>

          <p
            style={{
              fontSize: '14px',
              lineHeight: 1.65,
              color: '#CBD5E1',
              maxWidth: '520px',
              margin: '0 0 28px 0',
            }}
          >
            Platform terpadu pengelolaan inventaris periferal, dokumentasi inspeksi teknisi, serta penentuan kelayakan perbaikan dan upgrade berbasis metode{' '}
            <strong style={{ color: '#FFFFFF' }}>Simple Additive Weighting (SAW)</strong>.
          </p>

          {/* 3 Interactive Feature Cards */}
          <div className="login-info-features" style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '520px' }}>
            <div className="login-feature-card">
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(34, 211, 238, 0.16)',
                  color: '#22D3EE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Monitor size={19} />
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#FFFFFF' }}>
                  Inventaris &amp; Kondisi Fisik Periferal
                </div>
                <div style={{ fontSize: '12px', color: '#CBD5E1', marginTop: '2px', lineHeight: 1.45 }}>
                  Pantau kesiapan keyboard, mouse, monitor, dan printer di Lab Utama, Lab Tambahan, serta Ruang Administrasi.
                </div>
              </div>
            </div>

            <div className="login-feature-card">
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(59, 130, 246, 0.25)',
                  color: '#93C5FD',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <BarChart3 size={19} />
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#FFFFFF' }}>
                  Pemeringkatan Prioritas Metode SAW
                </div>
                <div style={{ fontSize: '12px', color: '#CBD5E1', marginTop: '2px', lineHeight: 1.45 }}>
                  Evaluasi objektif berdasarkan 7 kriteria terukur (kerusakan, usia, frekuensi, biaya, dampak, suku cadang, kelayakan).
                </div>
              </div>
            </div>

            <div className="login-feature-card">
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(16, 185, 129, 0.2)',
                  color: '#6EE7B7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ShieldCheck size={19} />
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#FFFFFF' }}>
                  Keputusan Pimpinan &amp; Laporan Resmi
                </div>
                <div style={{ fontSize: '12px', color: '#CBD5E1', marginTop: '2px', lineHeight: 1.45 }}>
                  Alur kerja kolaboratif Admin, Teknisi, dan Pimpinan lengkap dengan jejak audit dan cetak laporan bertanda tangan.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Lab Address Footer */}
        <div
          className="login-info-content"
          style={{
            marginTop: '28px',
            paddingTop: '16px',
            borderTop: '1px solid rgba(255, 255, 255, 0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            fontSize: '12px',
            color: '#94A3B8',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={14} color="#22D3EE" />
            Jl. Ponpes Baron Rt.03 Rw.13 Cilendek Barat, Kota Bogor
          </span>
          <span>Unit IT &amp; Lab Komputer</span>
        </div>
      </div>

      {/* ============================================================== */}
      {/* PANEL KANAN: AKSES LOGIN SISTEM                                */}
      {/* ============================================================== */}
      <div className="login-form-panel">
        <div className="login-form-card">
          {/* Top Gradient Accent Bar */}
          <div style={{ height: '5px', background: 'linear-gradient(90deg, #172554 0%, #3B82F6 55%, #22D3EE 100%)' }} />

          <div style={{ padding: '30px 28px 28px 28px' }}>
            {/* Form Header — Rata Tengah dengan Logo dari Database */}
            <div style={{ marginBottom: '22px', textAlign: 'center' }}>
              <div
                style={{
                  width: '62px',
                  height: '62px',
                  margin: '0 auto 12px auto',
                  borderRadius: '16px',
                  backgroundColor: branding.logo_url && !logoLoadFailed ? '#FFFFFF' : '#172554',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1.5px solid rgba(59, 130, 246, 0.35)',
                  boxShadow: '0 8px 20px rgba(37, 99, 235, 0.14)',
                  overflow: 'hidden',
                  padding: branding.logo_url && !logoLoadFailed ? '5px' : 0,
                }}
              >
                {branding.logo_url && !logoLoadFailed ? (
                  <img
                    src={branding.logo_url}
                    alt="Logo Aplikasi"
                    onError={() => setLogoLoadFailed(true)}
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <Server size={28} color="#22D3EE" />
                )}
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  color: 'var(--electric-blue)',
                  backgroundColor: '#EFF6FF',
                  border: '1px solid #BFDBFE',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  marginBottom: '10px',
                }}
              >
                <Sparkles size={13} />
                <span>Portal Akses Pengguna</span>
              </div>
              <h2 style={{ fontSize: '21px', fontWeight: 800, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
                Login Sistem
              </h2>
              <p style={{ fontSize: '13px', color: '#64748B', margin: '5px auto 0 auto', lineHeight: 1.5, maxWidth: '340px' }}>
                Silakan masuk sesuai akun peran Anda untuk mengakses dashboard {branding.institution_name || 'laboratorium'}.
              </p>

              {/* Role Access Pills (Rata Tengah) */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '12px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 9px', borderRadius: '6px', backgroundColor: '#EEF2FF', color: '#4338CA', border: '1px solid #C7D2FE' }}>
                  Administrator
                </span>
                <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 9px', borderRadius: '6px', backgroundColor: '#ECFDF5', color: '#047857', border: '1px solid #A7F3D0' }}>
                  Teknisi Lab
                </span>
                <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 9px', borderRadius: '6px', backgroundColor: '#F5F3FF', color: '#6D28D9', border: '1px solid #DDD6FE' }}>
                  Pimpinan
                </span>
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="anim-fade-in"
                style={{
                  backgroundColor: '#FEE2E2',
                  border: '1px solid #FCA5A5',
                  borderRadius: '10px',
                  padding: '11px 14px',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '9px',
                }}
              >
                <AlertCircle size={17} color="#DC2626" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '12.5px', color: '#991B1B', lineHeight: 1.45, fontWeight: 600 }}>
                  {authError}
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Input Username */}
              <div>
                <label
                  htmlFor="username"
                  style={{
                    display: 'block',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '6px',
                  }}
                >
                  Nama Pengguna / Email
                </label>
                <div style={{ position: 'relative' }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '13px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#64748B',
                      pointerEvents: 'none',
                      display: 'flex',
                    }}
                  >
                    <User size={16} />
                  </div>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Masukkan username atau email..."
                    autoComplete="username"
                    required
                    style={{
                      width: '100%',
                      padding: '10.5px 14px 10.5px 40px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-color)',
                      fontSize: '13.5px',
                      backgroundColor: '#F8FAFC',
                      color: 'var(--text-primary)',
                      outline: 'none',
                      transition: 'all 0.2s ease',
                    }}
                    onFocus={(e) => {
                      e.target.style.backgroundColor = '#FFFFFF';
                      e.target.style.borderColor = 'var(--electric-blue)';
                      e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.16)';
                    }}
                    onBlur={(e) => {
                      e.target.style.backgroundColor = '#F8FAFC';
                      e.target.style.borderColor = 'var(--border-color)';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>

              {/* Input Password with Eye Toggle */}
              <div>
                <label
                  htmlFor="password"
                  style={{
                    display: 'block',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '6px',
                  }}
                >
                  Kata Sandi
                </label>
                <div style={{ position: 'relative' }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '13px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#64748B',
                      pointerEvents: 'none',
                      display: 'flex',
                    }}
                  >
                    <Lock size={16} />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Masukkan kata sandi..."
                    autoComplete="current-password"
                    required
                    style={{
                      width: '100%',
                      padding: '10.5px 42px 10.5px 40px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-color)',
                      fontSize: '13.5px',
                      backgroundColor: '#F8FAFC',
                      color: 'var(--text-primary)',
                      outline: 'none',
                      transition: 'all 0.2s ease',
                    }}
                    onFocus={(e) => {
                      e.target.style.backgroundColor = '#FFFFFF';
                      e.target.style.borderColor = 'var(--electric-blue)';
                      e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.16)';
                    }}
                    onBlur={(e) => {
                      e.target.style.backgroundColor = '#F8FAFC';
                      e.target.style.borderColor = 'var(--border-color)';
                      e.target.style.boxShadow = 'none';
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#64748B',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '6px',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--electric-blue)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#64748B')}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Animated Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="login-submit-btn"
              >
                {submitting ? (
                  <>
                    <RefreshCw size={16} className="anim-spin" />
                    <span>Memverifikasi Akun...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk ke Sistem</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

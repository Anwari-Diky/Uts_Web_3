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
  CheckCircle2,
  X,
  RefreshCw,
  Mail,
  Key,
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

  // Forgot Password / Email Reset state
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetStep, setResetStep] = useState(1); // 1: enter email, 2: enter OTP & new password
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [showResetNewPass, setShowResetNewPass] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState(null);
  const [resetSuccess, setResetSuccess] = useState(null);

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
    if (!username.trim() || !password) {
      setAuthError('Nama pengguna dan kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    await login(username.trim(), password);
    setSubmitting(false);
  };

  const handleOpenResetModal = () => {
    setResetStep(1);
    setResetEmail('');
    setResetOtp('');
    setResetNewPass('');
    setResetConfirmPass('');
    setResetError(null);
    setResetSuccess(null);
    setShowResetModal(true);
  };

  const handleRequestResetCode = async (e) => {
    e.preventDefault();
    setResetError(null);
    setResetSuccess(null);

    const cleanEmail = resetEmail.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setResetError('Masukkan alamat email terdaftar yang valid.');
      return;
    }

    setResetLoading(true);
    try {
      const res = await fetch('/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error?.message || 'Gagal mengirim kode reset kata sandi.');
      }

      setResetSuccess(json?.data?.message || 'Kode verifikasi telah dikirim ke email Anda.');
      setResetStep(2);
    } catch (err) {
      setResetError(err.message || 'Terjadi kesalahan saat menghubungi server email.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleConfirmResetPassword = async (e) => {
    e.preventDefault();
    setResetError(null);
    setResetSuccess(null);

    if (!/^\d{6}$/.test(resetOtp.trim())) {
      setResetError('Kode verifikasi harus terdiri dari 6 digit angka.');
      return;
    }
    if (!resetNewPass || resetNewPass.length < 6) {
      setResetError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (resetNewPass !== resetConfirmPass) {
      setResetError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setResetLoading(true);
    try {
      const res = await fetch('/api/v1/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resetEmail.trim(),
          code: resetOtp.trim(),
          new_password: resetNewPass,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        const detailMsg = Array.isArray(json?.error?.details) && json.error.details.length > 0
          ? json.error.details.map((d) => d.message).join('; ')
          : '';
        throw new Error(detailMsg || json?.error?.message || 'Gagal mereset kata sandi.');
      }

      setResetSuccess(json?.data?.message || 'Kata sandi berhasil diperbarui.');
      setTimeout(() => {
        setShowResetModal(false);
      }, 1500);
    } catch (err) {
      setResetError(err.message || 'Gagal mereset kata sandi.');
    } finally {
      setResetLoading(false);
    }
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
                Masuk ke Sistem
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
                className="anim-fade-in"
                style={{
                  backgroundColor: '#FEE2E2',
                  border: '1px solid #FECACA',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <AlertCircle size={16} color="#DC2626" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '12.5px', color: '#991B1B', lineHeight: 1.4, fontWeight: 500 }}>
                  {authError}
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                    onChange={(e) => setUsername(e.target.value)}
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

              {/* Input Password with Eye Toggle & Forgot Link */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label
                    htmlFor="password"
                    style={{
                      display: 'block',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                    }}
                  >
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={handleOpenResetModal}
                    style={{
                      fontSize: '12px',
                      fontWeight: 600,
                      color: 'var(--electric-blue)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Lupa kata sandi?
                  </button>
                </div>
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
                    onChange={(e) => setPassword(e.target.value)}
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

      {/* ============================================================== */}
      {/* MODAL: RESET KATA SANDI VIA EMAIL ASLI                         */}
      {/* ============================================================== */}
      {showResetModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div
            className="anim-fade-in"
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              maxWidth: '430px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--electric-blue)',
                  }}
                >
                  <Key size={19} />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                    Reset Kata Sandi
                  </h3>
                  <span style={{ fontSize: '12px', color: '#64748B' }}>
                    {resetStep === 1 ? 'Kirim kode verifikasi ke email terdaftar' : 'Masukkan kode OTP dan sandi baru'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            {resetError && (
              <div
                style={{
                  backgroundColor: '#FEE2E2',
                  border: '1px solid #FECACA',
                  color: '#991B1B',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  marginBottom: '14px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                }}
              >
                <AlertCircle size={15} color="#DC2626" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{resetError}</span>
              </div>
            )}

            {resetSuccess && (
              <div
                style={{
                  backgroundColor: '#DCFCE7',
                  border: '1px solid #BBF7D0',
                  color: '#166534',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  marginBottom: '14px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                }}
              >
                <CheckCircle2 size={15} color="#16A34A" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{resetSuccess}</span>
              </div>
            )}

            {resetStep === 1 ? (
              <form onSubmit={handleRequestResetCode} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '5px' }}>
                    Alamat Email Akun
                  </label>
                  <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748B', display: 'flex' }}>
                      <Mail size={16} />
                    </div>
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="input-field"
                      placeholder="contoh@gmail.com"
                      style={{ paddingLeft: '38px' }}
                      required
                    />
                  </div>
                  <span style={{ display: 'block', fontSize: '11px', color: '#64748B', marginTop: '5px' }}>
                    Kode verifikasi 6 digit akan dikirim langsung ke kotak masuk email tersebut.
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                  <button type="button" onClick={() => setShowResetModal(false)} className="btn-secondary">
                    Batal
                  </button>
                  <button type="submit" disabled={resetLoading} className="btn-primary">
                    {resetLoading ? 'Mengirim...' : 'Kirim Kode ke Email'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleConfirmResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                    Kode Verifikasi (6 Digit)
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ''))}
                    className="input-field"
                    placeholder="Masukkan 6 digit kode dari email..."
                    style={{ letterSpacing: '3px', fontWeight: 700, textAlign: 'center' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                    Kata Sandi Baru
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showResetNewPass ? 'text' : 'password'}
                      value={resetNewPass}
                      onChange={(e) => setResetNewPass(e.target.value)}
                      className="input-field"
                      placeholder="Minimal 6 karakter..."
                      style={{ paddingRight: '38px' }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetNewPass(!showResetNewPass)}
                      style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748B' }}
                    >
                      {showResetNewPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                    Konfirmasi Kata Sandi Baru
                  </label>
                  <input
                    type={showResetNewPass ? 'text' : 'password'}
                    value={resetConfirmPass}
                    onChange={(e) => setResetConfirmPass(e.target.value)}
                    className="input-field"
                    placeholder="Ulangi kata sandi baru..."
                    required
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setResetStep(1);
                      setResetError(null);
                      setResetSuccess(null);
                    }}
                    style={{ fontSize: '12px', color: 'var(--electric-blue)', fontWeight: 600 }}
                  >
                    &larr; Ganti / Kirim Ulang Email
                  </button>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" onClick={() => setShowResetModal(false)} className="btn-secondary">
                      Batal
                    </button>
                    <button type="submit" disabled={resetLoading} className="btn-primary">
                      {resetLoading ? 'Menyimpan...' : 'Simpan Sandi Baru'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

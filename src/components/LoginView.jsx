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
  Key
} from 'lucide-react';

export const LoginView = () => {
  const { login, authError, setAuthError } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Branding state
  const [branding, setBranding] = useState({
    app_title: 'SPK Periferal',
    institution_name: 'Ponpes Al Ihsan Baron',
    logo_url: null,
  });
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);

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
            });
          }
        }
      } catch (err) {
        // Fallback to default branding
      }
    };

    fetchBranding();

    return () => {
      isMounted = false;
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
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#F8FAFC',
        backgroundImage: `
          radial-gradient(circle at 10% 15%, rgba(59, 130, 246, 0.08) 0%, transparent 40%),
          radial-gradient(circle at 90% 85%, rgba(34, 211, 238, 0.08) 0%, transparent 45%),
          radial-gradient(circle at 50% 50%, rgba(241, 245, 249, 0.5) 0%, transparent 70%)
        `,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 16px',
        position: 'relative',
      }}
    >
      <div style={{ width: '100%', maxWidth: '420px', zIndex: 1 }}>
        {/* Brand / Logo Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              margin: '0 auto 14px auto',
              borderRadius: '18px',
              backgroundColor: '#0F172A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(34, 211, 238, 0.2), 0 2px 6px rgba(15, 23, 42, 0.1)',
              border: '1.5px solid rgba(34, 211, 238, 0.4)',
              overflow: 'hidden',
              transition: 'transform 0.2s ease',
            }}
          >
            {branding.logo_url && !logoLoadFailed ? (
              <img
                src={branding.logo_url}
                alt="Logo Sistem"
                onError={() => setLogoLoadFailed(true)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  padding: '6px',
                }}
              />
            ) : (
              <Server size={32} color="var(--accent-cyan)" />
            )}
          </div>

          <h1
            style={{
              fontSize: '22px',
              fontWeight: 800,
              color: 'var(--text-primary)',
              letterSpacing: '-0.025em',
              margin: 0,
            }}
          >
            {branding.app_title || 'SPK Periferal'}
          </h1>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'rgba(59, 130, 246, 0.08)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: '20px',
              padding: '3px 10px',
              marginTop: '6px',
              fontSize: '11.5px',
              fontWeight: 600,
              color: 'var(--electric-blue)',
            }}
          >
            <span
              className="anim-pulse-dot"
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--accent-cyan)',
              }}
            />
            {branding.institution_name || 'Ponpes Al Ihsan Baron'}
          </div>
        </div>

        {/* Login Card */}
        <div
          className="anim-fade-in"
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            padding: '28px 26px',
            border: '1px solid rgba(226, 232, 240, 0.85)',
            boxShadow: '0 20px 35px -10px rgba(15, 23, 42, 0.07), 0 1px 3px rgba(0, 0, 0, 0.04)',
          }}
        >
          <div style={{ marginBottom: '18px' }}>
            <h2 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              Masuk ke Sistem
            </h2>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '3px', margin: 0 }}>
              Silakan masukkan kredensial akun Anda untuk mengakses sistem.
            </p>
          </div>

          {authError && (
            <div
              style={{
                backgroundColor: '#FEE2E2',
                border: '1px solid #FECACA',
                borderRadius: '8px',
                padding: '10px 14px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <AlertCircle size={15} color="#DC2626" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: '12.5px', color: '#991B1B', lineHeight: 1.4 }}>
                {authError}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {/* Input Username */}
            <div>
              <label
                htmlFor="username"
                style={{
                  display: 'block',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  marginBottom: '5px',
                }}
              >
                Nama Pengguna / Email
              </label>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    position: 'absolute',
                    left: '12px',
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
                    padding: '10px 14px 10px 38px',
                    borderRadius: '9px',
                    border: '1px solid var(--border-color)',
                    fontSize: '13.5px',
                    backgroundColor: '#FFFFFF',
                    color: 'var(--text-primary)',
                    outline: 'none',
                    transition: 'all 0.15s ease',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--electric-blue)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--border-color)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>

            {/* Input Password with Eye Toggle */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '5px' }}>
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
                    left: '12px',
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
                    padding: '10px 42px 10px 38px',
                    borderRadius: '9px',
                    border: '1px solid var(--border-color)',
                    fontSize: '13.5px',
                    backgroundColor: '#FFFFFF',
                    color: 'var(--text-primary)',
                    outline: 'none',
                    transition: 'all 0.15s ease',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--electric-blue)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--border-color)';
                    e.target.style.boxShadow = 'none';
                  }}
                />

                {/* Eye toggle button */}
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
                    transition: 'color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--electric-blue)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#64748B')}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{
                width: '100%',
                padding: '11px',
                fontSize: '13.5px',
                fontWeight: 600,
                borderRadius: '9px',
                marginTop: '4px',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              {submitting ? (
                <>
                  <RefreshCw size={15} className="anim-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <span>Masuk ke Sistem</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>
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

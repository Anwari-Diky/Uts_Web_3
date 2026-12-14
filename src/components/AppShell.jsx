import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import {
  Server,
  LayoutDashboard,
  HardDrive,
  Camera,
  History,
  Sliders,
  Award,
  ClipboardList,
  BarChart3,
  Lightbulb,
  FileText,
  Users,
  UserCheck,
  ScrollText,
  Settings,
  LogOut,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  XCircle,
  Play,
  Activity,
  Menu,
  X,
  Bell,
  ClipboardCheck
} from 'lucide-react';
import { DeviceManagement } from './DeviceManagement.jsx';
import { DamageDocumentationView } from './DamageDocumentationView.jsx';
import { CriteriaManagement } from './CriteriaManagement.jsx';
import { AssessmentAndSaw } from './AssessmentAndSaw.jsx';
import { RecommendationsAndFollowUp } from './RecommendationsAndFollowUp.jsx';
import { DashboardView } from './DashboardView.jsx';
import { ReportsAndExport } from './ReportsAndExport.jsx';
import { ActivityLogsView } from './ActivityLogsView.jsx';
import { UserManagement } from './UserManagement.jsx';

export const AppShell = () => {
  const { user, token, logout } = useAuth();
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pendingDecisionCount, setPendingDecisionCount] = useState(0);

  // Direct navigation handler for all completed modules
  const handleDashboardNavigate = (menu) => {
    if (menu) {
      setActiveMenu(menu);
    }
  };

  // Dynamic branding state (Title, Institution, and Logo)
  const [branding, setBranding] = useState({
    app_title: 'SPK Periferal',
    institution_name: 'Ponpes Al Ihsan Baron',
    logo_url: null,
  });

  useEffect(() => {
    if (!token) return;
    const fetchBranding = async () => {
      try {
        const res = await fetch('/api/v1/settings', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          const b = json.data?.app_branding;
          if (b) {
            setBranding({
              app_title: b.app_title || 'SPK Periferal',
              institution_name: b.institution_name || 'Ponpes Al Ihsan Baron',
              logo_url: b.logo_url || null,
            });
          }
        }
      } catch (e) {
        // ignore
      }
    };
    fetchBranding();

    const handleBrandingUpdate = (e) => {
      if (e.detail) {
        setBranding((prev) => ({ ...prev, ...e.detail }));
      } else {
        fetchBranding();
      }
    };
    window.addEventListener('app-branding-updated', handleBrandingUpdate);
    return () => window.removeEventListener('app-branding-updated', handleBrandingUpdate);
  }, [token]);

  // Fetch pending SAW recommendations count for Pimpinan/Admin decision badge
  useEffect(() => {
    if (!token || !['pimpinan', 'admin'].includes(user?.role)) {
      setPendingDecisionCount(0);
      return;
    }

    const fetchPendingDecisions = async () => {
      try {
        const res = await fetch('/api/v1/recommendations?decision_status=pending', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          const items = Array.isArray(json.data) ? json.data : [];
          setPendingDecisionCount(items.length);
        }
      } catch {
        // ignore network errors
      }
    };

    fetchPendingDecisions();
    const handleRecUpdated = () => fetchPendingDecisions();
    window.addEventListener('recommendations-updated', handleRecUpdated);
    return () => window.removeEventListener('recommendations-updated', handleRecUpdated);
  }, [token, user?.role, activeMenu]);

  // RBAC Navigation Configuration conforming to SOT/PRD.md Section 4 & SOT/UI-GUIDELINE.md Section 4
  const navigationGroups = [
    {
      group: 'Ringkasan',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'pimpinan', 'teknisi'] },
      ],
    },
    {
      group: 'Perangkat',
      items: [
        { id: 'devices', label: 'Data Perangkat', icon: HardDrive, roles: ['admin', 'pimpinan', 'teknisi'] },
        { id: 'damage-docs', label: 'Dokumentasi Kerusakan', icon: Camera, roles: ['admin', 'pimpinan', 'teknisi'] },
        { id: 'repair-history', label: 'Riwayat Perbaikan & Upgrade', icon: History, roles: ['admin', 'pimpinan', 'teknisi'] },
      ],
    },
    {
      group: 'Metode SAW',
      items: [
        { id: 'criteria', label: 'Kriteria & Bobot', icon: Sliders, roles: ['admin', 'pimpinan'] },
        { id: 'scale-guides', label: 'Skala Penilaian', icon: Award, roles: ['admin', 'pimpinan', 'teknisi'] },
        { id: 'assessments', label: 'Penilaian Perangkat', icon: ClipboardList, roles: ['admin', 'pimpinan', 'teknisi'] },
        { id: 'saw-results', label: 'Hasil & Peringkat', icon: BarChart3, roles: ['admin', 'pimpinan', 'teknisi'] },
        { id: 'recommendations', label: 'Rekomendasi Keputusan', icon: Lightbulb, roles: ['admin', 'pimpinan', 'teknisi'] },
      ],
    },
    {
      group: 'Pelaporan',
      items: [
        { id: 'reports', label: 'Laporan', icon: FileText, roles: ['admin', 'pimpinan'] },
      ],
    },
    {
      group: 'Administrasi',
      items: [
        { id: 'users', label: 'Manajemen Pengguna', icon: Users, roles: ['admin'] },
        { id: 'profile', label: 'Profil Saya', icon: UserCheck, roles: ['teknisi', 'pimpinan'] },
        { id: 'activity-logs', label: 'Log Aktivitas', icon: ScrollText, roles: ['admin', 'pimpinan'] },
        { id: 'settings', label: 'Pengaturan Sistem', icon: Settings, roles: ['admin'] },
      ],
    },
  ];

  // Filter navigation by role (server-side authority principle)
  const allowedGroups = navigationGroups
    .map((grp) => ({
      ...grp,
      items: grp.items.filter((item) => item.roles.includes(user?.role)),
    }))
    .filter((grp) => grp.items.length > 0);

  const isMenuAllowed = (menuId) => {
    if (menuId === 'dashboard' || menuId === 'notifications') return true;
    return allowedGroups.some((grp) => grp.items.some((item) => item.id === menuId));
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return <span className="badge badge-success">Administrator</span>;
      case 'pimpinan':
        return <span className="badge badge-info">Pimpinan Lab</span>;
      case 'teknisi':
        return <span className="badge badge-warning">Teknisi Lapangan</span>;
      default:
        return <span className="badge badge-info">{role}</span>;
    }
  };

  return (
    <div className="app-shell-root">
      {/* Sidebar Navigation (248px desktop conforming to SOT/UI-GUIDELINE.md) */}
      <aside
        className={`no-print app-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}
        style={{
          width: '248px',
          backgroundColor: 'var(--primary-navy)',
          color: 'var(--surface-white)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 40,
          transition: 'transform 200ms ease',
        }}
      >
        {/* Brand Header */}
        <div
          style={{
            padding: '20px 18px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '8px',
              backgroundColor: branding.logo_url ? '#FFFFFF' : 'rgba(255, 255, 255, 0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              flexShrink: 0,
              overflow: 'hidden',
              padding: branding.logo_url ? '3px' : 0,
            }}
          >
            {branding.logo_url ? (
              <img
                src={branding.logo_url}
                alt={branding.app_title}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  if (e.currentTarget.nextElementSibling) {
                    e.currentTarget.nextElementSibling.style.display = 'block';
                  }
                }}
              />
            ) : null}
            <Server
              size={20}
              color="var(--accent-cyan)"
              style={{ display: branding.logo_url ? 'none' : 'block' }}
            />
          </div>
          <div style={{ overflow: 'hidden' }}>
            <h1
              style={{
                fontSize: '15px',
                fontWeight: 700,
                color: 'var(--surface-white)',
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
              }}
            >
              {branding.app_title || 'SPK Periferal'}
            </h1>
            <p style={{ fontSize: '11px', color: '#94A3B8', opacity: 0.9, marginTop: '2px' }}>
              {branding.institution_name || 'Ponpes Al Ihsan Baron'}
            </p>
          </div>
        </div>

        {/* Navigation Menus */}
        <nav
          style={{
            flex: 1,
            padding: '16px 12px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          {allowedGroups.map((grp) => (
            <div key={grp.group}>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  color: '#94A3B8',
                  letterSpacing: '0.04em',
                  padding: '0 8px 6px 8px',
                }}
              >
                {grp.group}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeMenu === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveMenu(item.id);
                        setMobileMenuOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-input)',
                        fontSize: '13px',
                        fontWeight: isActive ? 600 : 400,
                        backgroundColor: isActive ? 'var(--electric-blue)' : 'transparent',
                        color: 'var(--surface-white)',
                        textAlign: 'left',
                        width: '100%',
                        boxShadow: isActive ? '0 2px 8px rgba(59, 130, 246, 0.35)' : 'none',
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <Icon size={16} color={isActive ? '#FFFFFF' : '#94A3B8'} style={{ opacity: isActive ? 1 : 0.85, flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                        {item.label}
                      </span>
                      {item.id === 'recommendations' && pendingDecisionCount > 0 && ['pimpinan', 'admin'].includes(user?.role) && (
                        <span
                          title={`${pendingDecisionCount} rekomendasi menunggu keputusan & persetujuan`}
                          style={{
                            minWidth: '20px',
                            height: '20px',
                            padding: '0 6px',
                            borderRadius: '999px',
                            backgroundColor: isActive ? '#FFFFFF' : '#F59E0B',
                            color: isActive ? '#1D4ED8' : '#0F172A',
                            fontSize: '11px',
                            fontWeight: 800,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            boxShadow: '0 2px 6px rgba(245, 158, 11, 0.45)',
                          }}
                        >
                          {pendingDecisionCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User Profile Footer */}
        <div
          style={{
            padding: '16px',
            borderTop: '1px solid rgba(255, 255, 255, 0.12)',
            backgroundColor: 'rgba(0, 0, 0, 0.15)',
          }}
        >
          <div
            onClick={() => setActiveMenu('profile')}
            title="Klik untuk mengelola Profil Saya"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '12px',
              cursor: 'pointer',
              padding: '6px 8px',
              borderRadius: '8px',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'rgba(59, 130, 246, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '13px',
                color: 'var(--surface-white)',
                border: '1px solid rgba(59, 130, 246, 0.5)',
              }}
            >
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--surface-white)',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                }}
              >
                {user?.full_name}
              </div>
              <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                @{user?.username}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            {getRoleBadge(user?.role)}
            <button
              onClick={logout}
              title="Keluar dari sistem"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                color: '#94A3B8',
                fontSize: '12px',
                padding: '4px 8px',
                borderRadius: '6px',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <LogOut size={14} />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Backdrop Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="no-print"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            zIndex: 35,
            backdropFilter: 'blur(2px)',
          }}
        />
      )}

      {/* Main Container Layout */}
      <div className="app-main-layout">
        {/* Topbar */}
        <header
          className="no-print"
          style={{
            minHeight: '60px',
            backgroundColor: 'var(--primary-navy)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 30,
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flexShrink: 1 }}>
            {/* Mobile Hamburger Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mobile-menu-toggle"
              aria-label="Toggle navigation menu"
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: 'var(--surface-white)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <span className="hide-on-mobile" style={{ fontSize: '13px', color: '#94A3B8' }}>Navigasi</span>
            <span className="hide-on-mobile" style={{ fontSize: '13px', color: '#64748B' }}>/</span>
            <strong style={{ fontSize: '14px', color: 'var(--surface-white)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {{
                dashboard: 'Dashboard',
                devices: 'Data Perangkat',
                'damage-docs': 'Dokumentasi Kerusakan',
                'repair-history': 'Riwayat Perbaikan & Upgrade',
                criteria: 'Kriteria & Bobot',
                'scale-guides': 'Skala Penilaian',
                assessments: 'Penilaian Perangkat',
                'saw-results': 'Hasil & Peringkat',
                recommendations: 'Rekomendasi Keputusan',
                reports: 'Laporan',
                users: 'Manajemen Pengguna',
                'activity-logs': 'Log Aktivitas',
                settings: 'Pengaturan Sistem',
                notifications: 'Notifikasi Lab',
              }[activeMenu] || activeMenu}
            </strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {/* Pending Decision Notification Pill (Pimpinan) */}
            {user?.role === 'pimpinan' && pendingDecisionCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveMenu('recommendations')}
                title="Klik untuk melihat & menyetujui rekomendasi keputusan"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: 'rgba(245, 158, 11, 0.18)',
                  color: '#FCD34D',
                  border: '1px solid rgba(245, 158, 11, 0.45)',
                  borderRadius: '999px',
                  padding: '5px 11px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <ClipboardCheck size={14} color="#FBBF24" />
                <span>{pendingDecisionCount} Perlu Keputusan</span>
              </button>
            )}

            {/* Notifications Bell */}
            <button
              onClick={() => setActiveMenu('notifications')}
              title="Notifikasi Lab"
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                backgroundColor: activeMenu === 'notifications' ? 'rgba(59, 130, 246, 0.25)' : 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                cursor: 'pointer',
                color: activeMenu === 'notifications' ? 'var(--accent-cyan)' : 'var(--surface-white)',
                flexShrink: 0,
              }}
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-3px',
                    right: '-3px',
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--status-danger)',
                    color: '#fff',
                    fontSize: '10px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: '#F1F5F9',
                padding: '4px 10px',
                borderRadius: 'var(--radius-badge)',
                fontSize: '11.5px',
                fontWeight: 600,
                border: '1px solid rgba(255, 255, 255, 0.18)',
                whiteSpace: 'nowrap',
              }}
            >
              <Calendar size={13} color="var(--accent-cyan)" />
              <span className="header-badge-text-mobile">Periode </span>
              <span>2026 / Ganjil</span>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: 'rgba(34, 211, 238, 0.14)',
                color: 'var(--accent-cyan)',
                padding: '4px 10px',
                borderRadius: 'var(--radius-badge)',
                fontSize: '11.5px',
                fontWeight: 600,
                border: '1px solid rgba(34, 211, 238, 0.32)',
                whiteSpace: 'nowrap',
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-cyan)',
                  boxShadow: '0 0 0 2px rgba(34, 211, 238, 0.35)',
                  display: 'inline-block',
                }}
              />
              <span className="header-badge-text-mobile">Sistem </span>
              <span>Aktif</span>
            </div>
          </div>
        </header>

        {/* Main Body */}
        <main className="container" style={{ flex: 1, width: '100%' }}>
          {!isMenuAllowed(activeMenu) ? (
            <div className="card anim-fade-in" style={{ padding: '48px 24px', textAlign: 'center', backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'var(--status-danger-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', color: 'var(--status-danger)' }}>
                <ShieldAlert size={28} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Akses Halaman Dibatasi
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--text-gray-green)', maxWidth: '480px', margin: '8px auto 20px auto', lineHeight: '1.6' }}>
                Peran Anda ({user?.role}) tidak memiliki wewenang untuk membuka modul <code>{activeMenu}</code> sesuai matriks hak akses sistem.
              </p>
              <button onClick={() => setActiveMenu('dashboard')} className="btn-primary" style={{ padding: '9px 20px' }}>
                <LayoutDashboard size={15} />
                <span>Kembali ke Dashboard</span>
              </button>
            </div>
          ) : activeMenu === 'devices' ? (
            <DeviceManagement />
          ) : activeMenu === 'damage-docs' ? (
            <DamageDocumentationView />
          ) : activeMenu === 'criteria' ? (
            <CriteriaManagement defaultTab="criteria" />
          ) : activeMenu === 'scale-guides' ? (
            <CriteriaManagement defaultTab="scales" />
          ) : activeMenu === 'settings' ? (
            <CriteriaManagement defaultTab="system-settings" />
          ) : activeMenu === 'assessments' ? (
            <AssessmentAndSaw defaultTab="assessments" />
          ) : activeMenu === 'saw-results' ? (
            <AssessmentAndSaw defaultTab="saw-results" />
          ) : activeMenu === 'recommendations' ? (
            <RecommendationsAndFollowUp defaultTab="recommendations" />
          ) : activeMenu === 'repair-history' ? (
            <RecommendationsAndFollowUp defaultTab="follow-up" />
          ) : activeMenu === 'notifications' ? (
            <RecommendationsAndFollowUp defaultTab="notifications" />
          ) : activeMenu === 'reports' ? (
            <ReportsAndExport />
          ) : activeMenu === 'activity-logs' ? (
            <ActivityLogsView />
          ) : activeMenu === 'users' ? (
            <UserManagement defaultTab="all-users" />
          ) : activeMenu === 'profile' ? (
            <UserManagement defaultTab="profile" />
          ) : activeMenu === 'dashboard' ? (
            <DashboardView onNavigate={handleDashboardNavigate} />
          ) : (
            <div className="card" style={{ padding: '48px 24px', textAlign: 'center' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Menu Tidak Ditemukan
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--text-gray-green)', maxWidth: '540px', margin: '8px auto 20px auto' }}>
                Fitur yang Anda pilih ({activeMenu}) tidak tersedia atau tidak termasuk dalam cakupan sistem.
              </p>
              <button onClick={() => setActiveMenu('dashboard')} className="btn-primary">
                <LayoutDashboard size={15} />
                Kembali ke Dashboard
              </button>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer
          className="no-print"
          style={{
            borderTop: '1px solid var(--border-soft)',
            backgroundColor: 'var(--base-white)',
            padding: '16px 24px',
            textAlign: 'center',
            fontSize: '12px',
            color: 'var(--text-gray-green)',
          }}
        >
          Sistem Pendukung Keputusan Periferal · Laboratorium Komputer Pondok Pesantren Al Ihsan Baron
        </footer>
      </div>
    </div>
  );
};

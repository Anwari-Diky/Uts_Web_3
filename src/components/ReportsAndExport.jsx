import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import {
  FileText,
  Download,
  Printer,
  FileSpreadsheet,
  Layers,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  Building,
  HardDrive,
  TrendingUp,
  UserCheck,
  Wrench,
  Globe,
  Phone,
  Server,
  Maximize2
} from 'lucide-react';

const formatRupiah = (val) => {
  const num = Number(val) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
};

const getColumnAlignment = (key) => {
  // Rata Tengah: Peringkat, Nilai Preferensi (V), Kategori Prioritas, Kode Perangkat, Kategori, Status, Tanggal, ID
  if (
    key === 'rank_position' ||
    key === 'preference_value' ||
    key === 'priority_band' ||
    key === 'code' ||
    key === 'device_code' ||
    key === 'id' ||
    key === 'category_name' ||
    key === 'condition_status' ||
    key === 'operational_status' ||
    key === 'decision_status' ||
    key === 'status' ||
    key === 'action_type' ||
    key === 'decision_at'
  ) {
    return 'center';
  }
  // Rata Kanan: Nilai keuangan / biaya
  if (key.includes('cost') || key === 'purchase_value') {
    return 'right';
  }
  // Rata Kiri: Nama perangkat, lokasi, merek/model, rekomendasi sistem, permasalahan, catatan, petugas
  return 'left';
};

const CONDITION_LABELS = {
  baik: { label: 'Baik', bg: '#DCFCE7', color: '#15803D', border: '#86EFAC' },
  perlu_perhatian: { label: 'Perlu Perhatian', bg: '#FEF3C7', color: '#B45309', border: '#FCD34D' },
  rusak_ringan: { label: 'Rusak Ringan', bg: '#FEF3C7', color: '#D97706', border: '#FDE68A' },
  rusak_berat: { label: 'Rusak Berat', bg: '#FEE2E2', color: '#B91C1C', border: '#FCA5A5' },
  tidak_berfungsi: { label: 'Tidak Berfungsi', bg: '#FEE2E2', color: '#991B1B', border: '#F87171' },
};

const OPERATIONAL_LABELS = {
  aktif: 'Aktif',
  perlu_pemeriksaan: 'Perlu Pemeriksaan',
  dalam_perbaikan: 'Dalam Perbaikan',
  'di-upgrade': 'Di-upgrade',
  nonaktif: 'Nonaktif',
};

const DECISION_LABELS = {
  APPROVED: { label: 'Disetujui', bg: '#DCFCE7', color: '#15803D', border: '#86EFAC' },
  REJECTED: { label: 'Ditolak', bg: '#FEE2E2', color: '#B91C1C', border: '#FCA5A5' },
  DEFERRED: { label: 'Ditunda', bg: '#FEF3C7', color: '#B45309', border: '#FCD34D' },
  PENDING: { label: 'Menunggu', bg: '#E2E8F0', color: '#475569', border: '#CBD5E1' },
};

const REPAIR_STATUS_LABELS = {
  COMPLETED: { label: 'Selesai', bg: '#DCFCE7', color: '#15803D', border: '#86EFAC' },
  IN_PROGRESS: { label: 'Dalam Proses', bg: '#DBEAFE', color: '#1D4ED8', border: '#93C5FD' },
  PLANNED: { label: 'Direncanakan', bg: '#FEF3C7', color: '#B45309', border: '#FCD34D' },
  CANCELLED: { label: 'Dibatalkan', bg: '#F1F5F9', color: '#64748B', border: '#CBD5E1' },
};

const ACTION_TYPE_LABELS = {
  REPAIR: 'Perbaikan',
  UPGRADE: 'Upgrade',
  REPLACEMENT: 'Penggantian',
  MAINTENANCE: 'Pemeliharaan',
  INSPECTION: 'Inspeksi',
};

const REPORT_TYPES = [
  {
    id: 'saw_ranking',
    label: 'Hasil & Peringkat SAW',
    desc: 'Matriks nilai preferensi (V) dan prioritas',
    docCode: 'SAW',
    icon: TrendingUp,
  },
  {
    id: 'decisions',
    label: 'Keputusan Pimpinan',
    desc: 'Status persetujuan dan arahan resmi',
    docCode: 'KEP',
    icon: CheckCircle2,
  },
  {
    id: 'inventory',
    label: 'Data Perangkat Lab',
    desc: 'Inventaris, kondisi fisik, dan nilai aset',
    docCode: 'INV',
    icon: HardDrive,
  },
  {
    id: 'repairs',
    label: 'Riwayat Perbaikan',
    desc: 'Tindak lanjut teknisi dan realisasi biaya',
    docCode: 'SRV',
    icon: Wrench,
  },
];

export const ReportsAndExport = () => {
  const { token } = useAuth();
  const [reportType, setReportType] = useState('saw_ranking');
  const [periods, setPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState('');
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [locations, setLocations] = useState([]);
  const [selectedLocationId, setSelectedLocationId] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('');
  const [paperSize, setPaperSize] = useState('A4'); // 'A4' | 'F4'
  const [orientation, setOrientation] = useState('portrait'); // 'portrait' | 'landscape'

  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState(null);

  // Fetch initial filters & settings
  const fetchSettingsAndFilters = useCallback(async () => {
    try {
      const [resP, resC, resL, resS] = await Promise.all([
        fetch('/api/v1/assessment-periods', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/v1/device-categories', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/v1/locations', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/v1/settings', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (resP.ok) {
        const p = (await resP.json()).data || [];
        setPeriods(p);
        const active = p.find((item) => item.is_active === 1) || p[0];
        if (active) setSelectedPeriodId(active.id);
      }

      if (resC.ok) {
        setCategories((await resC.json()).data || []);
      }

      if (resL.ok) {
        setLocations((await resL.json()).data || []);
      }

      if (resS.ok) {
        const s = (await resS.json()).data || {};
        setSettings(s);
      }
    } catch (e) {
      console.error('Failed to load filters or settings:', e);
    }
  }, [token]);

  useEffect(() => {
    fetchSettingsAndFilters();

    const handleBrandingUpdate = (e) => {
      if (e.detail?.branding) {
        setSettings((prev) => ({
          ...prev,
          app_branding: e.detail.branding,
        }));
      } else {
        fetchSettingsAndFilters();
      }
    };

    window.addEventListener('app-branding-updated', handleBrandingUpdate);
    return () => window.removeEventListener('app-branding-updated', handleBrandingUpdate);
  }, [fetchSettingsAndFilters]);

  // Fetch report data
  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        type: reportType,
      });
      if (selectedPeriodId && (reportType === 'saw_ranking' || reportType === 'decisions')) {
        queryParams.set('period_id', selectedPeriodId);
      }
      if (reportType === 'inventory') {
        if (selectedCategoryId) queryParams.set('category_id', selectedCategoryId);
        if (selectedLocationId) queryParams.set('location_id', selectedLocationId);
        if (selectedCondition) queryParams.set('condition_status', selectedCondition);
      }

      const res = await fetch(`/api/v1/reports/data?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setReportData(json.data);
      }
    } catch (err) {
      console.error('Failed to load report data:', err);
    } finally {
      setLoading(false);
    }
  }, [token, reportType, selectedPeriodId, selectedCategoryId, selectedLocationId, selectedCondition]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  // Trigger Excel CSV Download
  const handleDownloadCsv = () => {
    const queryParams = new URLSearchParams({
      type: reportType,
    });
    if (selectedPeriodId && (reportType === 'saw_ranking' || reportType === 'decisions')) {
      queryParams.set('period_id', selectedPeriodId);
    }
    if (reportType === 'inventory') {
      if (selectedCategoryId) queryParams.set('category_id', selectedCategoryId);
      if (selectedLocationId) queryParams.set('location_id', selectedLocationId);
      if (selectedCondition) queryParams.set('condition_status', selectedCondition);
    }

    const url = `/api/v1/reports/export/csv?${queryParams.toString()}`;
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.blob())
      .then((blob) => {
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `laporan_${reportType}_${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      })
      .catch((err) => console.error(err));
  };

  // Trigger Print / PDF
  const handlePrint = () => {
    window.print();
  };

  const columns = reportData?.columns || [];
  const items = reportData?.items || [];
  const summary = reportData?.summary || {};
  const signees = reportData?.signees || {};
  const logoUrl = settings?.app_branding?.logo_url || null;
  const activeReportMeta = REPORT_TYPES.find((r) => r.id === reportType) || REPORT_TYPES[0];

  const teknisiDisplayName =
    signees?.teknisi?.full_name ||
    settings?.report_signees?.teknisi_name ||
    'Teknisi Laboratorium';

  const pimpinanDisplayName =
    signees?.pimpinan?.full_name ||
    settings?.report_signees?.kepala_lab_name ||
    'Pimpinan / Kepala Lab';

  const activePeriodObj = periods.find((p) => p.id === parseInt(selectedPeriodId, 10));
  const docNumber = `SPK-LAB/${activeReportMeta.docCode}/${new Date().getFullYear()}/${String(new Date().getMonth() + 1).padStart(2, '0')}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Dynamic Print Stylesheet for A4 & F4 with Portrait & Landscape Orientation */}
      <style>
        {`
          @media print {
            @page {
              size: ${
                paperSize === 'F4'
                  ? orientation === 'landscape'
                    ? '330mm 215mm'
                    : '215mm 330mm'
                  : orientation === 'landscape'
                  ? 'A4 landscape'
                  : 'A4 portrait'
              };
              margin: ${orientation === 'landscape' ? '1.2cm 1.5cm' : '1.5cm 1.2cm'};
            }
            body, html {
              background-color: #ffffff !important;
              color: #000000 !important;
              margin: 0 !important;
              padding: 0 !important;
              width: 100% !important;
            }
            .no-print,
            aside,
            header,
            footer,
            button,
            .btn-primary,
            .btn-secondary {
              display: none !important;
              visibility: hidden !important;
            }
            .app-shell-root,
            .app-main-layout,
            #root,
            main,
            .container {
              margin-left: 0 !important;
              margin-right: 0 !important;
              margin-top: 0 !important;
              margin-bottom: 0 !important;
              padding: 0 !important;
              width: 100% !important;
              max-width: 100% !important;
              display: block !important;
              background: transparent !important;
              box-shadow: none !important;
              border: none !important;
            }
            .print-document-wrapper {
              overflow: visible !important;
              padding: 0 !important;
            }
            .print-document {
              display: block !important;
              width: 100% !important;
              max-width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
              border: none !important;
              box-shadow: none !important;
              border-radius: 0 !important;
              background: #ffffff !important;
            }
            .table {
              width: 100% !important;
              table-layout: auto !important;
              border-collapse: collapse !important;
            }
            .table th, .table td {
              border: 1px solid #4b5563 !important;
              padding: ${orientation === 'landscape' ? '6px 10px' : '6px 7px'} !important;
              font-size: ${orientation === 'landscape' ? '11px' : '10.5px'} !important;
            }
            .table th {
              background-color: #f3f4f6 !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .table td span,
            .report-summary-box,
            .report-summary-box div {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .print-signatures,
            .report-summary-box,
            tr {
              page-break-inside: avoid !important;
            }
          }
        `}
      </style>

      {/* Non-print Toolbar & Controls */}
      <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Header Bar */}
        <div
          className="card"
          style={{
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            border: '1px solid var(--border-soft)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--electric-blue-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--electric-blue)',
                }}
              >
                <FileSpreadsheet size={20} />
              </div>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                Manajemen Laporan &amp; Dokumen Resmi
              </h2>
              <span className="badge badge-info">Dokumen Resmi</span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              Setiap jenis laporan memiliki ringkasan analisis khusus, pratinjau cetak (A4/F4), dan ekspor Excel (.CSV).
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={handleDownloadCsv}
              className="btn-secondary"
              style={{ fontSize: '13px', padding: '9px 16px', borderRadius: '10px' }}
              title="Unduh berkas Microsoft Excel (.CSV)"
            >
              <Download size={15} color="var(--electric-blue)" />
              Unduh Excel (.CSV)
            </button>

            <button
              onClick={handlePrint}
              className="btn-primary"
              style={{
                fontSize: '13px',
                padding: '9px 18px',
                borderRadius: '10px',
              }}
              title="Cetak atau Simpan PDF dengan KOP Surat Resmi"
            >
              <Printer size={15} />
              Cetak / Simpan PDF
            </button>
          </div>
        </div>

        {/* 4-Card Report Type Switcher */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))',
            gap: '12px',
          }}
        >
          {REPORT_TYPES.map((rt) => {
            const Icon = rt.icon;
            const isActive = reportType === rt.id;
            return (
              <button
                key={rt.id}
                type="button"
                onClick={() => setReportType(rt.id)}
                style={{
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: isActive ? '2px solid var(--electric-blue)' : '1px solid var(--border-soft)',
                  backgroundColor: isActive ? '#EFF6FF' : '#FFFFFF',
                  boxShadow: isActive ? '0 4px 12px rgba(59, 130, 246, 0.12)' : 'var(--shadow-sm)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '9px',
                    backgroundColor: isActive ? 'var(--electric-blue)' : '#F1F5F9',
                    color: isActive ? '#FFFFFF' : '#64748B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={17} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: isActive ? 'var(--primary-navy)' : 'var(--text-primary)' }}>
                    {rt.label}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', lineHeight: 1.35 }}>
                    {rt.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Filter & Paper Format Bar */}
        <div
          className="card"
          style={{
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            border: '1px solid var(--border-soft)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            {/* Filter Periode */}
            {(reportType === 'saw_ranking' || reportType === 'decisions') && (
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>
                  Periode Penilaian:
                </label>
                <select
                  value={selectedPeriodId}
                  onChange={(e) => setSelectedPeriodId(e.target.value)}
                  className="input-select"
                  style={{
                    fontSize: '13px',
                    padding: '8px 12px',
                    minWidth: '185px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-soft)',
                    backgroundColor: 'var(--canvas-soft)',
                    outline: 'none',
                  }}
                >
                  <option value="">Semua Periode</option>
                  {periods.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} {p.is_active ? '(Aktif)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Filter Inventaris: Kategori, Lokasi, Kondisi */}
            {reportType === 'inventory' && (
              <>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>
                    Kategori Perangkat:
                  </label>
                  <select
                    value={selectedCategoryId}
                    onChange={(e) => setSelectedCategoryId(e.target.value)}
                    style={{
                      fontSize: '13px',
                      padding: '8px 12px',
                      minWidth: '155px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-soft)',
                      backgroundColor: 'var(--canvas-soft)',
                    }}
                  >
                    <option value="">Semua Kategori</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>
                    Lokasi Lab:
                  </label>
                  <select
                    value={selectedLocationId}
                    onChange={(e) => setSelectedLocationId(e.target.value)}
                    style={{
                      fontSize: '13px',
                      padding: '8px 12px',
                      minWidth: '155px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-soft)',
                      backgroundColor: 'var(--canvas-soft)',
                    }}
                  >
                    <option value="">Semua Lokasi</option>
                    {locations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>
                    Kondisi Fisik:
                  </label>
                  <select
                    value={selectedCondition}
                    onChange={(e) => setSelectedCondition(e.target.value)}
                    style={{
                      fontSize: '13px',
                      padding: '8px 12px',
                      minWidth: '155px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-soft)',
                      backgroundColor: 'var(--canvas-soft)',
                    }}
                  >
                    <option value="">Semua Kondisi</option>
                    <option value="baik">Baik</option>
                    <option value="perlu_perhatian">Perlu Perhatian</option>
                    <option value="rusak_ringan">Rusak Ringan</option>
                    <option value="rusak_berat">Rusak Berat</option>
                    <option value="tidak_berfungsi">Tidak Berfungsi</option>
                  </select>
                </div>
              </>
            )}

            {/* Paper Size Switcher (A4 vs F4) */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>
                Ukuran Kertas:
              </label>
              <div style={{ display: 'inline-flex', gap: '4px', backgroundColor: 'var(--canvas-soft)', padding: '3px', borderRadius: '8px', border: '1px solid var(--border-soft)' }}>
                <button
                  type="button"
                  onClick={() => setPaperSize('A4')}
                  style={{
                    padding: '5px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    borderRadius: '6px',
                    backgroundColor: paperSize === 'A4' ? 'var(--electric-blue)' : 'transparent',
                    color: paperSize === 'A4' ? '#ffffff' : 'var(--text-primary)',
                    boxShadow: paperSize === 'A4' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  }}
                >
                  A4
                </button>
                <button
                  type="button"
                  onClick={() => setPaperSize('F4')}
                  style={{
                    padding: '5px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    borderRadius: '6px',
                    backgroundColor: paperSize === 'F4' ? 'var(--electric-blue)' : 'transparent',
                    color: paperSize === 'F4' ? '#ffffff' : 'var(--text-primary)',
                    boxShadow: paperSize === 'F4' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  }}
                >
                  F4 / Folio
                </button>
              </div>
            </div>

            {/* Orientation Switcher (Portrait vs Landscape) */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>
                Orientasi Cetak:
              </label>
              <div style={{ display: 'inline-flex', gap: '4px', backgroundColor: 'var(--canvas-soft)', padding: '3px', borderRadius: '8px', border: '1px solid var(--border-soft)' }}>
                <button
                  type="button"
                  onClick={() => setOrientation('portrait')}
                  style={{
                    padding: '5px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    borderRadius: '6px',
                    backgroundColor: orientation === 'portrait' ? 'var(--electric-blue)' : 'transparent',
                    color: orientation === 'portrait' ? '#ffffff' : 'var(--text-primary)',
                    boxShadow: orientation === 'portrait' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  }}
                >
                  Potret (Tegak)
                </button>
                <button
                  type="button"
                  onClick={() => setOrientation('landscape')}
                  style={{
                    padding: '5px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    borderRadius: '6px',
                    backgroundColor: orientation === 'landscape' ? 'var(--electric-blue)' : 'transparent',
                    color: orientation === 'landscape' ? '#ffffff' : 'var(--text-primary)',
                    boxShadow: orientation === 'landscape' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  }}
                >
                  Lanskap (Melebar)
                </button>
              </div>
            </div>
          </div>

          <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', textAlign: 'right' }}>
            <div>
              Format: <strong>{paperSize === 'F4' ? 'F4 / Folio' : 'A4'}</strong> • <strong>{orientation === 'landscape' ? 'Lanskap' : 'Potret'}</strong>
            </div>
            <div style={{ marginTop: '3px' }}>
              Penandatangan Otomatis (User Aktif): <strong>{teknisiDisplayName}</strong> &amp; <strong>{pimpinanDisplayName}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Report Document Container (Scrollable horizontally on narrow mobile screens) */}
      <div className="print-document-wrapper" style={{ width: '100%', overflowX: 'auto', paddingBottom: '8px' }}>
      <div
        className="card print-document"
        style={{
          width: '100%',
          minWidth: '640px',
          maxWidth:
            orientation === 'landscape'
              ? paperSize === 'F4'
                ? '1080px'
                : '1000px'
              : paperSize === 'F4'
              ? '860px'
              : '820px',
          margin: '0 auto',
          padding:
            orientation === 'landscape'
              ? '36px 42px'
              : paperSize === 'F4'
              ? '42px 38px'
              : '36px 34px',
          backgroundColor: '#ffffff',
          boxShadow: '0 4px 24px -2px rgba(0, 0, 0, 0.08)',
          borderRadius: '10px',
          border: '1px solid #d1d5db',
          transition: 'max-width 0.25s ease, padding 0.25s ease',
        }}
      >
        {/* Official Letterhead (KOP SURAT RESMI LEMBAGA) */}
        <div className="print-header" style={{ marginBottom: '20px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              paddingBottom: '10px',
            }}
          >
            {/* Logo Kiri Atas (Dari Pengaturan Sistem) */}
            <div
              style={{
                width: '82px',
                height: '82px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="Logo Institusi"
                  style={{
                    maxWidth: '82px',
                    maxHeight: '82px',
                    objectFit: 'contain',
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: '14px',
                    backgroundColor: 'var(--primary-navy)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Server size={36} color="#ffffff" />
                </div>
              )}
            </div>

            {/* Teks Kop Surat Tengah */}
            <div style={{ flex: 1, textAlign: 'center' }}>
              <h2
                style={{
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#172554',
                  margin: 0,
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                }}
              >
                Lab Komputer
              </h2>
              <h1
                style={{
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#111827',
                  margin: '3px 0 0 0',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Pondok Pesantren Al Ihsan Baron Bogor
              </h1>
              <p
                style={{
                  fontSize: '11.5px',
                  color: '#374151',
                  margin: '3px 0 0 0',
                  lineHeight: 1.4,
                  fontWeight: 500,
                }}
              >
                Jl. Ponpes Baron Rt.03 Rw.13 Cilendek Barat, Kota Bogor, Jawa barat 16112
              </p>

              {/* Baris Media Sosial & Kontak Resmi */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginTop: '5px',
                  fontSize: '11px',
                  color: '#374151',
                  fontWeight: 500,
                }}
              >
                {/* Logo IG dan FB */}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  {/* IG Icon SVG */}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#172554" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: 'middle' }}>
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                  {/* FB Icon SVG */}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#172554" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: 'middle' }}>
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                  </svg>
                  <span>ponpesbaronbogr</span>
                </span>

                <span style={{ color: '#9ca3af' }}>•</span>

                {/* Telepon / Kontak WA */}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Phone size={12} color="#172554" />
                  <span>0812-1898-7172</span>
                </span>

                <span style={{ color: '#9ca3af' }}>•</span>

                {/* Website Resmi */}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Globe size={12} color="#172554" />
                  <span>alihsanbaronbogor.ponpes.id</span>
                </span>
              </div>
            </div>

            {/* Spacer Kanan Penyeimbang Logo */}
            <div style={{ width: '82px', flexShrink: 0 }} />
          </div>

          {/* Garis Ganda Pemisah KOP Surat Resmi */}
          <div style={{ borderBottom: '3px solid #111827', marginTop: '6px' }} />
          <div style={{ borderBottom: '1px solid #111827', marginTop: '2px', marginBottom: '18px' }} />

          {/* Judul Dokumen Laporan & Nomor Surat */}
          <div style={{ textAlign: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#111827', textTransform: 'uppercase', textDecoration: 'underline', letterSpacing: '0.3px', margin: 0 }}>
              {reportData?.title || 'Laporan Resmi Laboratorium'}
            </h3>
            <div style={{ fontSize: '11.5px', color: '#4B5563', marginTop: '4px' }}>
              Nomor: <strong>{docNumber}</strong> • Periode:{' '}
              <strong>{activePeriodObj?.name || 'Tahun Ajaran 2026/Ganjil'}</strong> • Dicetak:{' '}
              {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
          </div>
        </div>

        {/* Bagian Khusus Berbeda untuk Setiap Jenis Laporan */}
        {!loading && items.length > 0 && (
          <div className="report-summary-box" style={{ marginBottom: '16px' }}>
            {reportType === 'saw_ranking' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                  <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC' }}>
                    <div style={{ fontSize: '10px', color: '#64748B', fontWeight: 600 }}>Perangkat Dievaluasi</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>{items.length} Unit</div>
                  </div>
                  <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #FCA5A5', backgroundColor: '#FEF2F2' }}>
                    <div style={{ fontSize: '10px', color: '#991B1B', fontWeight: 600 }}>Prioritas Tinggi</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#B91C1C' }}>{summary?.priority_bands?.Tinggi || 0} Unit</div>
                  </div>
                  <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #FCD34D', backgroundColor: '#FFFBEB' }}>
                    <div style={{ fontSize: '10px', color: '#92400E', fontWeight: 600 }}>Prioritas Sedang</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#B45309' }}>{summary?.priority_bands?.Sedang || 0} Unit</div>
                  </div>
                  <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #BFDBFE', backgroundColor: '#EFF6FF' }}>
                    <div style={{ fontSize: '10px', color: '#1E40AF', fontWeight: 600 }}>Kandidat Upgrade</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#1D4ED8' }}>{summary?.upgrade_candidates || 0} Unit</div>
                  </div>
                </div>
                {Array.isArray(summary?.criteria_snapshot) && summary.criteria_snapshot.length > 0 && (
                  <div style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', fontSize: '10.5px', color: '#334155' }}>
                    <strong>Snapshot Bobot Kriteria SAW ({summary.period_name || 'Run Terakhir'}):</strong>{' '}
                    {summary.criteria_snapshot
                      .map((c) => `${c.criterion_key || c.key}: ${c.name} (${c.attribute_type === 'cost' ? 'Cost' : 'Benefit'}, w=${Number(c.weight).toFixed(2)})`)
                      .join(' • ')}
                  </div>
                )}
              </div>
            )}

            {reportType === 'decisions' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                  <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC' }}>
                    <div style={{ fontSize: '10px', color: '#64748B', fontWeight: 600 }}>Total Usulan</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>{summary?.total || items.length} Item</div>
                  </div>
                  <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #86EFAC', backgroundColor: '#F0FDF4' }}>
                    <div style={{ fontSize: '10px', color: '#166534', fontWeight: 600 }}>Disetujui Pimpinan</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#15803D' }}>{summary?.approved || 0} Item</div>
                  </div>
                  <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #FCD34D', backgroundColor: '#FFFBEB' }}>
                    <div style={{ fontSize: '10px', color: '#92400E', fontWeight: 600 }}>Ditunda / Menunggu</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#B45309' }}>{(summary?.deferred || 0) + (summary?.pending || 0)} Item</div>
                  </div>
                  <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #FCA5A5', backgroundColor: '#FEF2F2' }}>
                    <div style={{ fontSize: '10px', color: '#991B1B', fontWeight: 600 }}>Ditolak</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#B91C1C' }}>{summary?.rejected || 0} Item</div>
                  </div>
                </div>
                <p style={{ fontSize: '11px', color: '#374151', margin: 0, lineHeight: 1.45 }}>
                  Berdasarkan hasil evaluasi metode Simple Additive Weighting (SAW) dan rekomendasi teknis tim laboratorium, berikut adalah rekapitulasi penetapan keputusan resmi Pimpinan terhadap perangkat periferal laboratorium:
                </p>
              </div>
            )}

            {reportType === 'inventory' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                  <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC' }}>
                    <div style={{ fontSize: '10px', color: '#64748B', fontWeight: 600 }}>Total Unit Perangkat</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>{summary?.total_units ?? items.length} Unit</div>
                  </div>
                  <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #86EFAC', backgroundColor: '#F0FDF4' }}>
                    <div style={{ fontSize: '10px', color: '#166534', fontWeight: 600 }}>Kondisi Baik</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#15803D' }}>{summary?.by_condition?.baik || 0} Unit</div>
                  </div>
                  <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #FCA5A5', backgroundColor: '#FEF2F2' }}>
                    <div style={{ fontSize: '10px', color: '#991B1B', fontWeight: 600 }}>Perlu Perhatian / Rusak</div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#B91C1C' }}>
                      {(summary?.by_condition?.perlu_perhatian || 0) +
                        (summary?.by_condition?.rusak_ringan || 0) +
                        (summary?.by_condition?.rusak_berat || 0) +
                        (summary?.by_condition?.tidak_berfungsi || 0)}{' '}
                      Unit
                    </div>
                  </div>
                  <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #BFDBFE', backgroundColor: '#EFF6FF' }}>
                    <div style={{ fontSize: '10px', color: '#1E40AF', fontWeight: 600 }}>Total Nilai Aset</div>
                    <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#1D4ED8', marginTop: '1px' }}>{formatRupiah(summary?.total_value || 0)}</div>
                  </div>
                </div>
                {Array.isArray(summary?.by_category) && summary.by_category.length > 0 && (
                  <div style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', fontSize: '10.5px', color: '#334155' }}>
                    <strong>Rekapitulasi Kategori Inventaris:</strong>{' '}
                    {summary.by_category.map((c) => `${c.name}: ${c.count} Unit`).join('  |  ')}
                  </div>
                )}
              </div>
            )}

            {reportType === 'repairs' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC' }}>
                  <div style={{ fontSize: '10px', color: '#64748B', fontWeight: 600 }}>Total Tugas Penanganan</div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>{summary?.total_tasks ?? items.length} Tugas</div>
                </div>
                <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #86EFAC', backgroundColor: '#F0FDF4' }}>
                  <div style={{ fontSize: '10px', color: '#166534', fontWeight: 600 }}>Selesai / Dalam Proses</div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#15803D' }}>
                    {summary?.completed || 0} Selesai • {summary?.in_progress || 0} Proses
                  </div>
                </div>
                <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #FCD34D', backgroundColor: '#FFFBEB' }}>
                  <div style={{ fontSize: '10px', color: '#92400E', fontWeight: 600 }}>Total Estimasi Biaya</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#B45309', marginTop: '1px' }}>{formatRupiah(summary?.total_estimated_cost || 0)}</div>
                </div>
                <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #BFDBFE', backgroundColor: '#EFF6FF' }}>
                  <div style={{ fontSize: '10px', color: '#1E40AF', fontWeight: 600 }}>Total Biaya Riil Aktual</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#1D4ED8', marginTop: '1px' }}>{formatRupiah(summary?.total_actual_cost || 0)}</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tabel Data Laporan */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            Memuat data laporan...
          </div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)', border: '1px dashed #CBD5E1', borderRadius: '8px', marginBottom: '20px' }}>
            Tidak ada data untuk kriteria laporan yang dipilih.
          </div>
        ) : (
          <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
            <table className="table" style={{ width: '100%', fontSize: orientation === 'landscape' ? '11.5px' : '11px', borderCollapse: 'collapse', color: '#111827' }}>
              <thead>
                <tr style={{ backgroundColor: '#F3F4F6' }}>
                  <th style={{ width: '38px', textAlign: 'center', border: '1px solid #9CA3AF', padding: '8px 6px', fontWeight: 700 }}>No</th>
                  {columns.map((col) => {
                    const align = getColumnAlignment(col.key);
                    return (
                      <th
                        key={col.key}
                        style={{
                          border: '1px solid #9CA3AF',
                          padding: orientation === 'landscape' ? '8px 10px' : '8px 6px',
                          textAlign: align,
                          fontWeight: 700,
                        }}
                      >
                        {col.label}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {items.map((row, idx) => (
                  <tr key={idx} style={{ backgroundColor: idx % 2 === 1 ? '#F9FAFB' : '#FFFFFF' }}>
                    <td style={{ textAlign: 'center', border: '1px solid #D1D5DB', padding: '6px 6px', fontWeight: 600 }}>
                      {idx + 1}
                    </td>
                    {columns.map((col) => {
                      const val = row[col.key];
                      const align = getColumnAlignment(col.key);
                      const isCost = col.key.includes('cost') || col.key === 'purchase_value';
                      const isRank = col.key === 'rank_position';
                      const isCode = col.key === 'code' || col.key === 'device_code';
                      const isPreference = col.key === 'preference_value';
                      const isPriority = col.key === 'priority_band';
                      const isCondition = col.key === 'condition_status';
                      const isOperational = col.key === 'operational_status';
                      const isDecision = col.key === 'decision_status';
                      const isRepairStatus = col.key === 'status' && reportType === 'repairs';
                      const isActionType = col.key === 'action_type';

                      const condMeta = isCondition ? CONDITION_LABELS[val] : null;
                      const decMeta = isDecision ? DECISION_LABELS[String(val || '').toUpperCase()] : null;
                      const repMeta = isRepairStatus ? REPAIR_STATUS_LABELS[String(val || '').toUpperCase()] : null;

                      return (
                        <td
                          key={col.key}
                          style={{
                            border: '1px solid #D1D5DB',
                            padding: orientation === 'landscape' ? '6px 10px' : '6px 6px',
                            textAlign: align,
                            fontWeight: isRank || isPreference ? 700 : 'normal',
                          }}
                        >
                          {isPriority ? (
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontWeight: 700,
                                fontSize: '10.5px',
                                backgroundColor:
                                  val === 'Tinggi'
                                    ? '#FEE2E2'
                                    : val === 'Sedang'
                                    ? '#FEF3C7'
                                    : '#E5E7EB',
                                color:
                                  val === 'Tinggi'
                                    ? '#991B1B'
                                    : val === 'Sedang'
                                    ? '#92400E'
                                    : '#374151',
                                border: `1px solid ${
                                  val === 'Tinggi'
                                    ? '#FCA5A5'
                                    : val === 'Sedang'
                                    ? '#FCD34D'
                                    : '#D1D5DB'
                                }`,
                              }}
                            >
                              {val || '-'}
                            </span>
                          ) : isCondition && condMeta ? (
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontWeight: 700,
                                fontSize: '10px',
                                backgroundColor: condMeta.bg,
                                color: condMeta.color,
                                border: `1px solid ${condMeta.border}`,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {condMeta.label}
                            </span>
                          ) : isOperational ? (
                            <span>{OPERATIONAL_LABELS[val] || val || '-'}</span>
                          ) : isDecision && decMeta ? (
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontWeight: 700,
                                fontSize: '10px',
                                backgroundColor: decMeta.bg,
                                color: decMeta.color,
                                border: `1px solid ${decMeta.border}`,
                              }}
                            >
                              {decMeta.label}
                            </span>
                          ) : isRepairStatus && repMeta ? (
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontWeight: 700,
                                fontSize: '10px',
                                backgroundColor: repMeta.bg,
                                color: repMeta.color,
                                border: `1px solid ${repMeta.border}`,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {repMeta.label}
                            </span>
                          ) : isActionType ? (
                            <span style={{ fontWeight: 600 }}>
                              {ACTION_TYPE_LABELS[String(val || '').toUpperCase()] || val || '-'}
                            </span>
                          ) : isPreference ? (
                            <span style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: '0.3px', fontWeight: 700 }}>
                              {val ?? '-'}
                            </span>
                          ) : isRank ? (
                            <span style={{ fontWeight: 700 }}>
                              {val ?? '-'}
                            </span>
                          ) : isCode ? (
                            <span style={{ fontFamily: "monospace, 'Consolas', sans-serif", fontWeight: 600 }}>
                              {val ?? '-'}
                            </span>
                          ) : isCost && typeof val === 'number' ? (
                            <span style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                              {formatRupiah(val)}
                            </span>
                          ) : isCost && val === null ? (
                            <span style={{ color: '#6B7280' }}>-</span>
                          ) : (
                            String(val ?? '-')
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Lembar Pengesahan Resmi (Sign-off Block - Otomatis dari Nama Asli User Role Teknisi & Pimpinan) */}
        <div
          className="print-signatures"
          style={{
            marginTop: '32px',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '11.5px',
            color: '#111827',
            pageBreakInside: 'avoid',
          }}
        >
          {/* Penandatangan Kiri: Teknisi Laboratorium (Nama asli dari user role 'teknisi') */}
          <div style={{ textAlign: 'center', width: '240px' }}>
            <div>Diverifikasi oleh,</div>
            <div style={{ fontWeight: 600, marginTop: '2px' }}>Teknisi Laboratorium Komputer</div>
            <div style={{ height: '62px' }} />
            <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
              {teknisiDisplayName}
            </div>
            <div style={{ fontSize: '11px', color: '#4B5563', marginTop: '2px' }}>
              {signees?.teknisi?.email || settings?.report_signees?.teknisi_nip || 'Teknisi Pelaksana Lab'}
            </div>
          </div>

          {/* Penandatangan Kanan: Pimpinan (Nama asli dari user role 'pimpinan') */}
          <div style={{ textAlign: 'center', width: '240px' }}>
            <div>
              {settings?.lab_identity?.location || 'Bogor'},{' '}
              {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
            <div style={{ fontWeight: 600, marginTop: '2px' }}>Mengetahui &amp; Menyetujui,</div>
            <div style={{ fontWeight: 600 }}>Pimpinan / Kepala Laboratorium</div>
            <div style={{ height: '62px' }} />
            <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
              {pimpinanDisplayName}
            </div>
            <div style={{ fontSize: '11px', color: '#4B5563', marginTop: '2px' }}>
              {signees?.pimpinan?.email || settings?.report_signees?.kepala_lab_title || 'Pimpinan Pondok Pesantren / Lab'}
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

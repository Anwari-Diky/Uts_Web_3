import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import {
  Sliders,
  Award,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Save,
  RotateCcw,
  Plus,
  Play,
  Info,
  Clock,
  Shield,
  Layers,
  ArrowRight,
  Settings as SettingsIcon,
  Building,
  UserCheck,
  Server,
  Upload,
  Image as ImageIcon,
  Trash2
} from 'lucide-react';

const SOT_DEFAULT_WEIGHTS = {
  C1: 0.25,
  C2: 0.10,
  C3: 0.20,
  C4: 0.15,
  C5: 0.20,
  C6: 0.05,
  C7: 0.05,
};

export const CriteriaManagement = ({ defaultTab = 'criteria' }) => {
  const { user, token } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isTeknisi = user?.role === 'teknisi';

  const [activeTab, setActiveTab] = useState(defaultTab);

  useEffect(() => {
    if (defaultTab) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab]);

  // Criteria & Weights state
  const [criteria, setCriteria] = useState([]);
  const [totalWeight, setTotalWeight] = useState(1.0);
  const [isValidTotal, setIsValidTotal] = useState(true);
  const [loadingCriteria, setLoadingCriteria] = useState(true);
  const [weightsEditState, setWeightsEditState] = useState({});
  const [savingWeights, setSavingWeights] = useState(false);
  const [weightsMessage, setWeightsMessage] = useState(null);

  // Scale Guides state
  const [scaleGuides, setScaleGuides] = useState([]);
  const [selectedCriterionFilter, setSelectedCriterionFilter] = useState('');
  const [loadingScales, setLoadingScales] = useState(true);

  // Periods state
  const [periods, setPeriods] = useState([]);
  const [loadingPeriods, setLoadingPeriods] = useState(true);
  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [periodForm, setPeriodForm] = useState({
    name: '',
    start_date: '',
    end_date: '',
    is_active: 0,
  });
  const [submittingPeriod, setSubmittingPeriod] = useState(false);

  // System Settings (Branding Logo, Background Login, Penandatangan Laporan & Identitas Lab)
  const [settingsForm, setSettingsForm] = useState({
    app_title: 'SPK Periferal',
    institution_name: 'Ponpes Al Ihsan Baron',
    logo_url: null,
    login_bg_url: null,
    teknisi_name: 'Diki Anwari',
    teknisi_nip: 'NIP. 19880412 201402 1 002',
    kepala_lab_name: 'Ridwan Abdullah S.Kom',
    kepala_lab_title: 'Kepala Unit IT & Lab Komputer',
    lab_name: 'Lab Komputer Ponpes Al Ihsan Baron',
    lab_location: 'Bogor',
  });
  const [selectedLogoFile, setSelectedLogoFile] = useState(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState(null);
  const [selectedLoginBgFile, setSelectedLoginBgFile] = useState(null);
  const [loginBgPreviewUrl, setLoginBgPreviewUrl] = useState(null);
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState(null);

  // Fetch Criteria
  const fetchCriteria = useCallback(async () => {
    setLoadingCriteria(true);
    try {
      const res = await fetch('/api/v1/criteria', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        const items = json.data.items || [];
        setCriteria(items);
        setTotalWeight(json.data.totalWeight);
        setIsValidTotal(json.data.isValidTotal);

        // Populate edit state
        const editMap = {};
        items.forEach((c) => {
          editMap[c.id] = c.weight;
        });
        setWeightsEditState(editMap);
      }
    } catch (err) {
      console.error('Failed to load criteria:', err);
    } finally {
      setLoadingCriteria(false);
    }
  }, [token]);

  // Fetch Scale Guides
  const fetchScales = useCallback(async () => {
    setLoadingScales(true);
    try {
      const url = selectedCriterionFilter
        ? `/api/v1/assessment-scales?criterion_id=${selectedCriterionFilter}`
        : '/api/v1/assessment-scales';
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setScaleGuides(json.data || []);
      }
    } catch (err) {
      console.error('Failed to load scales:', err);
    } finally {
      setLoadingScales(false);
    }
  }, [token, selectedCriterionFilter]);

  // Fetch Periods
  const fetchPeriods = useCallback(async () => {
    setLoadingPeriods(true);
    try {
      const res = await fetch('/api/v1/assessment-periods', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setPeriods(json.data || []);
      }
    } catch (err) {
      console.error('Failed to load periods:', err);
    } finally {
      setLoadingPeriods(false);
    }
  }, [token]);

  // Fetch System Settings
  const fetchSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
      const res = await fetch('/api/v1/settings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        const s = json.data || {};
        const signees = s.report_signees || {};
        const lab = s.lab_identity || {};
        const branding = s.app_branding || {};
        setSettingsForm({
          app_title: branding.app_title || 'SPK Periferal',
          institution_name: branding.institution_name || 'Ponpes Al Ihsan Baron',
          logo_url: branding.logo_url || null,
          login_bg_url: branding.login_bg_url || null,
          teknisi_name: signees.teknisi_name || 'Diki Anwari',
          teknisi_nip: signees.teknisi_nip || 'NIP. 19880412 201402 1 002',
          kepala_lab_name: signees.kepala_lab_name || 'Ridwan Abdullah S.Kom',
          kepala_lab_title: signees.kepala_lab_title || 'Kepala Unit IT & Lab Komputer',
          lab_name: lab.name || 'Lab Komputer Ponpes Al Ihsan Baron',
          lab_location: lab.location || 'Bogor',
        });
        setLogoPreviewUrl(branding.logo_url || null);
        setSelectedLogoFile(null);
        setLoginBgPreviewUrl(branding.login_bg_url || null);
        setSelectedLoginBgFile(null);
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoadingSettings(false);
    }
  }, [token]);

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Ukuran berkas logo maksimal 5MB.');
        return;
      }
      setSelectedLogoFile(file);
      setLogoPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleResetLogo = () => {
    setSelectedLogoFile(null);
    setLogoPreviewUrl(null);
    setSettingsForm((prev) => ({ ...prev, logo_url: null }));
  };

  const handleLoginBgChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Ukuran berkas gambar latar maksimal 5MB.');
        return;
      }
      setSelectedLoginBgFile(file);
      setLoginBgPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleResetLoginBg = () => {
    setSelectedLoginBgFile(null);
    setLoginBgPreviewUrl(null);
    setSettingsForm((prev) => ({ ...prev, login_bg_url: null }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMessage(null);
    try {
      let finalLogoUrl = settingsForm.logo_url;
      let finalLoginBgUrl = settingsForm.login_bg_url;

      // Upload logo if new file was chosen
      if (selectedLogoFile) {
        const logoFormData = new FormData();
        logoFormData.append('logo', selectedLogoFile);

        const uploadRes = await fetch('/api/v1/settings/logo', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: logoFormData,
        });

        if (!uploadRes.ok) {
          const errData = await uploadRes.json().catch(() => ({}));
          throw new Error(errData.error?.message || 'Gagal mengunggah berkas logo.');
        }

        const uploadJson = await uploadRes.json();
        finalLogoUrl = uploadJson.data?.logo_url || null;
      }

      // Upload login background if new file was chosen
      if (selectedLoginBgFile) {
        const bgFormData = new FormData();
        bgFormData.append('login_bg', selectedLoginBgFile);

        const uploadBgRes = await fetch('/api/v1/settings/login-bg', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: bgFormData,
        });

        if (!uploadBgRes.ok) {
          const errData = await uploadBgRes.json().catch(() => ({}));
          throw new Error(errData.error?.message || 'Gagal mengunggah gambar latar login.');
        }

        const uploadBgJson = await uploadBgRes.json();
        finalLoginBgUrl = uploadBgJson.data?.login_bg_url || null;
      }

      const brandingPayload = {
        app_title: settingsForm.app_title.trim() || 'SPK Periferal',
        institution_name: settingsForm.institution_name.trim() || 'Ponpes Al Ihsan Baron',
        logo_url: finalLogoUrl,
        login_bg_url: finalLoginBgUrl,
      };

      const signeesPayload = {
        teknisi_name: settingsForm.teknisi_name.trim(),
        teknisi_nip: settingsForm.teknisi_nip.trim(),
        kepala_lab_name: settingsForm.kepala_lab_name.trim(),
        kepala_lab_title: settingsForm.kepala_lab_title.trim(),
      };
      const labPayload = {
        name: settingsForm.lab_name.trim(),
        location: settingsForm.lab_location.trim(),
      };

      const [resB, resS, resL] = await Promise.all([
        fetch('/api/v1/settings/app_branding', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ value: brandingPayload }),
        }),
        fetch('/api/v1/settings/report_signees', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ value: signeesPayload }),
        }),
        fetch('/api/v1/settings/lab_identity', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ value: labPayload }),
        }),
      ]);

      if (!resB.ok || !resS.ok || !resL.ok) {
        throw new Error('Gagal menyimpan pengaturan sistem.');
      }

      setSettingsMessage({
        type: 'success',
        text: 'Logo, nama branding aplikasi, dan data penandatangan berhasil disimpan ke database!',
      });

      // Dispatch global event for instantaneous AppShell update
      window.dispatchEvent(
        new CustomEvent('app-branding-updated', {
          detail: brandingPayload,
        })
      );

      fetchSettings();
    } catch (err) {
      setSettingsMessage({ type: 'danger', text: err.message });
    } finally {
      setSavingSettings(false);
    }
  };

  useEffect(() => {
    fetchCriteria();
    fetchScales();
    fetchPeriods();
    fetchSettings();
  }, [fetchCriteria, fetchScales, fetchPeriods, fetchSettings]);

  // Compute live sum of weights in edit state
  const computedEditSum = Math.round(
    Object.values(weightsEditState).reduce((acc, val) => acc + (parseFloat(val) || 0), 0) * 100000
  ) / 100000;
  const isEditSumValid = Math.abs(computedEditSum - 1.0) < 0.0001;

  // Handle single weight input change
  const handleWeightChange = (id, newVal) => {
    const val = parseFloat(newVal);
    setWeightsEditState((prev) => ({
      ...prev,
      [id]: Number.isNaN(val) ? 0 : val,
    }));
    setWeightsMessage(null);
  };

  // Reset to SOT defaults (0.25, 0.10, 0.20, 0.15, 0.20, 0.05, 0.05)
  const handleResetToSot = () => {
    const newEditMap = {};
    criteria.forEach((c) => {
      newEditMap[c.id] = SOT_DEFAULT_WEIGHTS[c.criterion_key] ?? c.weight;
    });
    setWeightsEditState(newEditMap);
    setWeightsMessage({ type: 'info', text: 'Bobot disetel ke konfigurasi standar SOT PRD v1.0 (Total: 1,00)' });
  };

  // Submit batch weights update (Admin only)
  const handleSaveWeights = async () => {
    if (!isEditSumValid) {
      alert(`Total bobot harus tepat 1,00 (100%). Total saat ini: ${computedEditSum}`);
      return;
    }

    setSavingWeights(true);
    setWeightsMessage(null);

    try {
      const payload = Object.entries(weightsEditState).map(([id, weight]) => ({
        id: parseInt(id, 10),
        weight: parseFloat(weight),
      }));

      const res = await fetch('/api/v1/criteria/weights', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ weights: payload }),
      });

      const resJson = await res.json();
      if (!res.ok) {
        throw new Error(resJson.error?.message || 'Gagal memperbarui bobot');
      }

      setWeightsMessage({ type: 'success', text: 'Bobot kriteria berhasil diperbarui dan divalidasi berjumlah tepat 1,00!' });
      fetchCriteria();
    } catch (err) {
      setWeightsMessage({ type: 'danger', text: err.message });
    } finally {
      setSavingWeights(false);
    }
  };

  // Activate period (Admin only)
  const handleActivatePeriod = async (periodId) => {
    try {
      const res = await fetch(`/api/v1/assessment-periods/${periodId}/activate`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchPeriods();
      }
    } catch (err) {
      console.error('Failed to activate period:', err);
    }
  };

  // Submit new period (Admin only)
  const handleCreatePeriod = async (e) => {
    e.preventDefault();
    setSubmittingPeriod(true);
    try {
      const res = await fetch('/api/v1/assessment-periods', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(periodForm),
      });

      const resJson = await res.json();
      if (!res.ok) {
        throw new Error(resJson.error?.message || 'Gagal membuat periode');
      }

      setShowPeriodModal(false);
      setPeriodForm({ name: '', start_date: '', end_date: '', is_active: 0 });
      fetchPeriods();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmittingPeriod(false);
    }
  };

  return (
    <div>
      {/* Top Header */}
      {activeTab === 'system-settings' ? (
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Pengaturan Sistem &amp; Pejabat
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-gray-green)', marginTop: '2px' }}>
            Pengaturan identitas laboratorium, logo instansi, dan pejabat penandatangan laporan resmi.
          </p>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Konfigurasi Model SAW &amp; Panduan Penilaian
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-gray-green)', marginTop: '2px' }}>
              Manajemen kriteria Simple Additive Weighting (SAW), kontrol total bobot 1,00, rubrik operasional, dan periode penilaian.
            </p>
          </div>

          {/* Tabs Navigation (Hanya Kriteria, Skala, dan Periode) */}
          <div
            style={{
              display: 'flex',
              gap: '8px',
              borderBottom: '1px solid var(--border-soft)',
              marginBottom: '20px',
            }}
          >
            <button
              onClick={() => setActiveTab('criteria')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                fontSize: '13px',
                fontWeight: 600,
                borderBottom: activeTab === 'criteria' ? '2px solid var(--electric-blue)' : '2px solid transparent',
                color: activeTab === 'criteria' ? 'var(--electric-blue)' : 'var(--text-gray-green)',
                backgroundColor: 'transparent',
              }}
            >
              <Sliders size={16} />
              Kriteria &amp; Bobot SAW
            </button>

            <button
              onClick={() => setActiveTab('scales')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                fontSize: '13px',
                fontWeight: 600,
                borderBottom: activeTab === 'scales' ? '2px solid var(--electric-blue)' : '2px solid transparent',
                color: activeTab === 'scales' ? 'var(--electric-blue)' : 'var(--text-gray-green)',
                backgroundColor: 'transparent',
              }}
            >
              <Award size={16} />
              Panduan Rubrik Skala (1-5)
            </button>

            <button
              onClick={() => setActiveTab('periods')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                fontSize: '13px',
                fontWeight: 600,
                borderBottom: activeTab === 'periods' ? '2px solid var(--electric-blue)' : '2px solid transparent',
                color: activeTab === 'periods' ? 'var(--electric-blue)' : 'var(--text-gray-green)',
                backgroundColor: 'transparent',
              }}
            >
              <Calendar size={16} />
              Periode Penilaian
            </button>
          </div>
        </>
      )}

      {/* Tab 1: Kriteria & Bobot */}
      {activeTab === 'criteria' && (
        <div>
          {/* Total Weight Status Banner + Visual Composition Bar */}
          <div
            className="card anim-fade-in"
            style={{
              backgroundColor: isValidTotal ? 'var(--status-success-bg)' : 'var(--status-danger-bg)',
              border: `1px solid ${isValidTotal ? 'var(--status-success-border)' : 'var(--status-danger-border)'}`,
              borderRadius: '12px',
              padding: '16px 20px',
              marginBottom: '20px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {isValidTotal ? (
                  <CheckCircle2 size={22} color="var(--status-success)" style={{ flexShrink: 0 }} />
                ) : (
                  <AlertTriangle size={22} color="var(--status-danger)" style={{ flexShrink: 0 }} />
                )}
                <div>
                  <strong style={{ fontSize: '15px', color: isValidTotal ? 'var(--status-success)' : 'var(--status-danger)' }}>
                    Total Bobot Aktif: {Math.round(totalWeight * 1000) / 10}% ({totalWeight.toFixed(2).replace('.', ',')}) —{' '}
                    {isValidTotal ? 'Valid (Siap Hitung SAW)' : 'Belum Valid (Harus Tepat 100% / 1,00)'}
                  </strong>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-primary)', margin: '2px 0 0 0' }}>
                    Setiap bobot menunjukkan persentase pengaruh kriteria terhadap nilai akhir SAW. Total seluruh kriteria wajib tepat <strong>100% (1,00)</strong>.
                  </p>
                </div>
              </div>

              {isAdmin && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button onClick={handleResetToSot} className="btn-secondary" style={{ padding: '7px 14px', fontSize: '12.5px' }}>
                    <RotateCcw size={14} />
                    Reset Standar SOT
                  </button>
                </div>
              )}
            </div>

            {/* Visual Proportion Summary Pills */}
            {criteria.length > 0 && (
              <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(15, 23, 42, 0.08)', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {criteria.map((c) => {
                  const pct = Math.round((c.weight || 0) * 1000) / 10;
                  return (
                    <span
                      key={c.id}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '3px 9px',
                        borderRadius: '6px',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        backgroundColor: '#FFFFFF',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-color)',
                      }}
                    >
                      <span style={{ color: 'var(--electric-blue)', fontWeight: 800 }}>{c.criterion_key}</span>
                      <span>{pct}%</span>
                      <span style={{ color: '#64748B', fontWeight: 500 }}>({Number(c.weight).toFixed(2).replace('.', ',')})</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {weightsMessage && (
            <div
              className="anim-fade-in"
              style={{
                backgroundColor: weightsMessage.type === 'success' ? 'var(--status-success-bg)' : weightsMessage.type === 'info' ? 'var(--status-info-bg)' : 'var(--status-danger-bg)',
                border: `1px solid ${weightsMessage.type === 'success' ? 'var(--status-success-border)' : weightsMessage.type === 'info' ? 'var(--status-info-border)' : 'var(--status-danger-border)'}`,
                color: weightsMessage.type === 'success' ? 'var(--status-success)' : weightsMessage.type === 'info' ? 'var(--status-info)' : 'var(--status-danger)',
                borderRadius: 'var(--radius-input)',
                padding: '10px 14px',
                fontSize: '13px',
                marginBottom: '16px',
              }}
            >
              {weightsMessage.text}
            </div>
          )}

          {/* Criteria Table */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '20px', borderRadius: '14px' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', minWidth: '760px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', width: '74px' }}>Kode</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)' }}>Nama &amp; Fungsi Kriteria</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', width: '195px' }}>Tipe Atribut</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', width: '155px' }}>Format Nilai</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', width: '175px' }}>Bobot Aktif</th>
                    {isAdmin && (
                      <th style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'right', width: '185px' }}>
                        Ubah Bobot (0,00–1,00)
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {criteria.map((c) => {
                    const savedPct = Math.round((Number(c.weight) || 0) * 1000) / 10;
                    const editVal = weightsEditState[c.id] ?? c.weight;
                    const editPct = Math.round((parseFloat(editVal) || 0) * 1000) / 10;

                    return (
                      <tr key={c.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '14px 16px' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '4px 10px',
                              borderRadius: '7px',
                              backgroundColor: '#EFF6FF',
                              border: '1px solid #BFDBFE',
                              fontFamily: 'monospace',
                              fontWeight: 800,
                              fontSize: '13px',
                              color: 'var(--primary-navy)',
                            }}
                          >
                            {c.criterion_key}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <strong style={{ color: 'var(--text-primary)', fontSize: '13.5px' }}>{c.name}</strong>
                          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '3px 0 0 0', lineHeight: 1.4 }}>
                            {c.description}
                          </p>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          {c.attribute_type === 'benefit' ? (
                            <div>
                              <span className="badge badge-success">Benefit</span>
                              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                                Nilai tinggi = lebih prioritas
                              </div>
                            </div>
                          ) : (
                            <div>
                              <span className="badge badge-warning">Cost</span>
                              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                                Biaya rendah = lebih prioritas
                              </div>
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '14px 16px', color: 'var(--text-secondary)', fontSize: '12.5px' }}>
                          {c.input_type === 'scale_1_5' ? 'Skor 1 – 5' : 'Nominal Rupiah (Rp)'}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '5px' }}>
                            <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--primary-navy)' }}>
                              {savedPct}%
                            </span>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>
                              (desimal {Number(c.weight).toFixed(2).replace('.', ',')})
                            </span>
                          </div>
                          <div style={{ width: '100%', height: '6px', backgroundColor: '#E2E8F0', borderRadius: '4px', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${Math.min(100, savedPct * 2.5)}%`,
                                height: '100%',
                                backgroundColor: c.attribute_type === 'cost' ? 'var(--status-warning)' : 'var(--electric-blue)',
                                borderRadius: '4px',
                                transition: 'width 0.35s ease',
                              }}
                            />
                          </div>
                        </td>
                        {isAdmin && (
                          <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end' }}>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                max="1"
                                value={editVal}
                                onChange={(e) => handleWeightChange(c.id, e.target.value)}
                                className="input-field"
                                style={{
                                  width: '82px',
                                  padding: '6px 8px',
                                  textAlign: 'right',
                                  fontSize: '13px',
                                  fontWeight: 700,
                                }}
                              />
                              <span
                                style={{
                                  minWidth: '46px',
                                  textAlign: 'right',
                                  fontSize: '12px',
                                  fontWeight: 700,
                                  color: 'var(--electric-blue)',
                                }}
                              >
                                = {editPct}%
                              </span>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Admin Live Weight Editor Footer */}
            {isAdmin && (
              <div
                style={{
                  padding: '16px 20px',
                  backgroundColor: '#F8FAFC',
                  borderTop: '1px solid var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Bobot Editor:</span>
                  <strong
                    style={{
                      fontSize: '15px',
                      color: isEditSumValid ? 'var(--status-success)' : 'var(--status-danger)',
                    }}
                  >
                    {Math.round(computedEditSum * 1000) / 10}% ({computedEditSum.toFixed(2).replace('.', ',')})
                  </strong>
                  {isEditSumValid ? (
                    <span className="badge badge-success" style={{ fontSize: '11.5px' }}>
                      Tepat 100% (1,00)
                    </span>
                  ) : (
                    <span className="badge badge-danger" style={{ fontSize: '11.5px' }}>
                      {computedEditSum < 1
                        ? `Kurang ${Math.round((1 - computedEditSum) * 1000) / 10}% (${(1 - computedEditSum).toFixed(2).replace('.', ',')})`
                        : `Lebih ${Math.round((computedEditSum - 1) * 1000) / 10}% (${(computedEditSum - 1).toFixed(2).replace('.', ',')})`}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={handleSaveWeights}
                    disabled={savingWeights || !isEditSumValid}
                    className="btn-primary"
                  >
                    <Save size={15} />
                    {savingWeights ? 'Menyimpan...' : 'Simpan Perubahan Bobot'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Panduan Membaca Angka Bobot & Atribut SAW */}
          <div
            className="card"
            style={{
              padding: '18px 22px',
              fontSize: '13px',
              color: 'var(--text-secondary)',
              borderRadius: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Info size={16} color="var(--electric-blue)" />
              <strong style={{ color: 'var(--text-primary)', fontSize: '14px' }}>Cara Membaca Angka Bobot &amp; Atribut SAW</strong>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                gap: '12px',
              }}
            >
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px 14px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 700, color: 'var(--primary-navy)', marginBottom: '4px', fontSize: '12.5px' }}>
                  1. Konversi Desimal ke Persen
                </div>
                <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5 }}>
                  Bobot <strong>0,25</strong> berarti kriteria menyumbang <strong>25%</strong> terhadap skor akhir SAW. Jumlah seluruh bobot (C1–C7) harus tepat <strong>1,00 (100%)</strong>.
                </p>
              </div>
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px 14px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 700, color: 'var(--status-success)', marginBottom: '4px', fontSize: '12.5px' }}>
                  2. Atribut Benefit (C1, C2, C3, C5, C6, C7)
                </div>
                <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5 }}>
                  Semakin besar skor penilaian (1–5), semakin tinggi nilai normalisasi dan semakin tinggi prioritas penanganannya.
                </p>
              </div>
              <div style={{ backgroundColor: '#F8FAFC', padding: '12px 14px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 700, color: 'var(--status-warning)', marginBottom: '4px', fontSize: '12.5px' }}>
                  3. Atribut Cost (C4 — Estimasi Biaya)
                </div>
                <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5 }}>
                  Semakin kecil estimasi biaya perbaikan (Rupiah), semakin tinggi nilai normalisasinya. Biaya Rp 0 otomatis bernilai normalisasi <strong>1,00</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Panduan Rubrik Skala (1-5) */}
      {activeTab === 'scales' && (
        <div>
          {/* C4 Cost Clarification Alert */}
          <div
            style={{
              backgroundColor: 'var(--surface-sage)',
              border: '1px solid var(--border-soft)',
              borderRadius: 'var(--radius-input)',
              padding: '16px 20px',
              marginBottom: '20px',
              fontSize: '13px',
            }}
          >
            <strong style={{ color: 'var(--brand-forest)', display: 'block', marginBottom: '4px' }}>
              Kriteria Biaya (C4 — Estimasi Biaya Perbaikan):
            </strong>
            <p style={{ color: 'var(--text-primary)', lineHeight: 1.5, margin: 0 }}>
              Kriteria C4 bertipe <strong>Cost</strong> (estimasi biaya lebih rendah dinormalisasi lebih tinggi). Biaya Rp 0 dinormalisasi aman bernilai 1,0.
            </p>
          </div>

          {/* Filter by criterion */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600 }}>Pilih Kriteria:</span>
            <select
              value={selectedCriterionFilter}
              onChange={(e) => setSelectedCriterionFilter(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-input)',
                border: '1px solid var(--border-soft)',
                fontSize: '13px',
              }}
            >
              <option value="">Semua Kriteria Skala</option>
              {criteria
                .filter((c) => c.input_type === 'scale_1_5')
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.criterion_key} — {c.name}
                  </option>
                ))}
            </select>
          </div>

          {/* Rubrics Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            {scaleGuides.map((guide) => (
              <div
                key={guide.id}
                className="card"
                style={{
                  padding: '16px 18px',
                  borderLeft: `4px solid ${guide.score >= 4 ? 'var(--status-danger)' : guide.score === 3 ? 'var(--status-warning)' : 'var(--status-success)'}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span className="badge badge-info" style={{ fontSize: '11px' }}>
                    {guide.criterion_key} · {guide.criterion_name}
                  </span>
                  <span
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--surface-sage)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '13px',
                      color: 'var(--brand-forest)',
                    }}
                  >
                    {guide.score}
                  </span>
                </div>

                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {guide.label}
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-gray-green)', marginTop: '4px', lineHeight: 1.4 }}>
                  {guide.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Periode Penilaian */}
      {activeTab === 'periods' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Daftar Periode Penilaian Laboratorium
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-gray-green)' }}>
                Setiap siklus penilaian dan eksekusi SAW dikaitkan dengan satu periode aktif.
              </p>
            </div>

            {isAdmin && (
              <button onClick={() => setShowPeriodModal(true)} className="btn-primary">
                <Plus size={15} />
                Tambah Periode Baru
              </button>
            )}
          </div>

          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--surface-sage)', borderBottom: '1px solid var(--border-soft)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>Nama Periode</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>Tanggal Mulai</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>Tanggal Selesai</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'center' }}>Penilaian</th>
                  {isAdmin && <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {periods.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border-soft)' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {p.name}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-gray-green)' }}>
                      {new Date(p.start_date).toLocaleDateString('id-ID')}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-gray-green)' }}>
                      {new Date(p.end_date).toLocaleDateString('id-ID')}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {p.is_active ? (
                        <span className="badge badge-success">
                          <CheckCircle2 size={12} /> Periode Aktif
                        </span>
                      ) : (
                        <span className="badge badge-info">Selesai / Nonaktif</span>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600 }}>
                      {p.assessment_count || 0}
                    </td>
                    {isAdmin && (
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        {!p.is_active && (
                          <button
                            onClick={() => handleActivatePeriod(p.id)}
                            className="btn-secondary"
                            style={{ padding: '5px 10px', fontSize: '12px' }}
                          >
                            <Play size={12} />
                            Jadikan Aktif
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Modal Create Period */}
          {showPeriodModal && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 50,
                padding: '16px',
              }}
            >
              <div className="card" style={{ width: '100%', maxWidth: '440px', padding: '24px' }}>
                <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '14px' }}>
                  Buat Periode Penilaian Baru
                </h3>
                <form onSubmit={handleCreatePeriod}>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                      Nama Periode *
                    </label>
                    <input
                      type="text"
                      value={periodForm.name}
                      onChange={(e) => setPeriodForm({ ...periodForm, name: e.target.value })}
                      placeholder="Contoh: Semester Ganjil 2026/2027"
                      required
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-input)',
                        border: '1px solid var(--border-soft)',
                        fontSize: '13px',
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                        Tanggal Mulai *
                      </label>
                      <input
                        type="date"
                        value={periodForm.start_date}
                        onChange={(e) => setPeriodForm({ ...periodForm, start_date: e.target.value })}
                        required
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: 'var(--radius-input)',
                          border: '1px solid var(--border-soft)',
                          fontSize: '13px',
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                        Tanggal Selesai *
                      </label>
                      <input
                        type="date"
                        value={periodForm.end_date}
                        onChange={(e) => setPeriodForm({ ...periodForm, end_date: e.target.value })}
                        required
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: 'var(--radius-input)',
                          border: '1px solid var(--border-soft)',
                          fontSize: '13px',
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                      <input
                        type="checkbox"
                        checked={periodForm.is_active === 1}
                        onChange={(e) => setPeriodForm({ ...periodForm, is_active: e.target.checked ? 1 : 0 })}
                      />
                      <span>Langsung tetapkan sebagai periode aktif</span>
                    </label>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setShowPeriodModal(false)}
                      className="btn-secondary"
                    >
                      Batal
                    </button>
                    <button type="submit" disabled={submittingPeriod} className="btn-primary">
                      {submittingPeriod ? 'Memproses...' : 'Simpan Periode'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Pengaturan Sistem & Pejabat Penandatangan Laporan */}
      {activeTab === 'system-settings' && (
        <div style={{ width: '100%' }}>
          {settingsMessage && (
            <div
              className="anim-fade-in"
              style={{
                backgroundColor: settingsMessage.type === 'success' ? 'var(--status-success-bg)' : 'var(--status-danger-bg)',
                color: settingsMessage.type === 'success' ? 'var(--status-success)' : 'var(--status-danger)',
                border: `1px solid ${settingsMessage.type === 'success' ? 'var(--status-success-border)' : 'var(--status-danger-border)'}`,
                borderRadius: '10px',
                padding: '12px 16px',
                fontSize: '13px',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '18px',
              }}
            >
              {settingsMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
              <span>{settingsMessage.text}</span>
            </div>
          )}

          {loadingSettings ? (
            <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Memuat pengaturan sistem...
            </div>
          ) : (
            <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Full-Width Responsive 2-Column Layout */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))',
                  gap: '20px',
                  alignItems: 'start',
                }}
              >
                {/* KOLOM KIRI: Branding, Logo Aplikasi & Latar Halaman Login */}
                <div className="card anim-fade-in" style={{ padding: '22px 24px', borderRadius: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <div
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '9px',
                        backgroundColor: 'var(--electric-blue-light)',
                        color: 'var(--electric-blue)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <ImageIcon size={18} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '15.5px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                        Branding, Logo &amp; Latar Login
                      </h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                        Identitas visual untuk sidebar, header, dan halaman login sistem.
                      </p>
                    </div>
                  </div>

                  {/* 2 Pratinjau Visual Berdampingan (Sidebar & Latar Login) */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))',
                      gap: '12px',
                      margin: '16px 0 18px 0',
                    }}
                  >
                    {/* Preview 1: Sidebar Header */}
                    <div
                      style={{
                        backgroundColor: '#F8FAFC',
                        border: '1px solid var(--border-color)',
                        borderRadius: '10px',
                        padding: '10px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '8px',
                      }}
                    >
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                        Pratinjau Logo &amp; Sidebar
                      </span>
                      <div
                        style={{
                          backgroundColor: 'var(--primary-navy)',
                          padding: '14px 12px',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          minHeight: '68px',
                        }}
                      >
                        <div
                          style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '8px',
                            backgroundColor: logoPreviewUrl ? '#FFFFFF' : 'rgba(255, 255, 255, 0.16)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            overflow: 'hidden',
                            padding: logoPreviewUrl ? '3px' : 0,
                            border: '1px solid rgba(255, 255, 255, 0.25)',
                          }}
                        >
                          {logoPreviewUrl ? (
                            <img src={logoPreviewUrl} alt="Logo Pratinjau" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                          ) : (
                            <Server size={20} color="#FFFFFF" />
                          )}
                        </div>
                        <div style={{ overflow: 'hidden' }}>
                          <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {settingsForm.app_title || 'SPK Periferal'}
                          </div>
                          <div style={{ fontSize: '10.5px', color: '#CBD5E1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {settingsForm.institution_name || 'Ponpes Al Ihsan Baron'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Preview 2: Login Background */}
                    <div
                      style={{
                        backgroundColor: '#F8FAFC',
                        border: '1px solid var(--border-color)',
                        borderRadius: '10px',
                        padding: '10px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '8px',
                      }}
                    >
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                        Pratinjau Latar Login
                      </span>
                      <div
                        style={{
                          minHeight: '68px',
                          borderRadius: '8px',
                          backgroundColor: '#172554',
                          backgroundImage: loginBgPreviewUrl
                            ? `linear-gradient(145deg, rgba(11, 20, 55, 0.78), rgba(23, 37, 84, 0.72)), url(${loginBgPreviewUrl})`
                            : 'linear-gradient(145deg, #0B1437 0%, #172554 55%, #1E3A8A 100%)',
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          padding: '12px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                        }}
                      >
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#FFFFFF' }}>
                          {loginBgPreviewUrl ? 'Foto Latar Kustom Aktif' : 'Gradasi Navy Default'}
                        </div>
                        <div style={{ fontSize: '10.5px', color: '#CBD5E1', marginTop: '2px' }}>
                          Panel kiri halaman login
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Form Inputs Branding */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '5px' }}>
                          Nama / Judul Aplikasi *
                        </label>
                        <input
                          type="text"
                          required
                          className="input-field"
                          value={settingsForm.app_title}
                          onChange={(e) => setSettingsForm({ ...settingsForm, app_title: e.target.value })}
                          placeholder="Contoh: SPK Periferal"
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '5px' }}>
                          Nama Lembaga / Subjudul *
                        </label>
                        <input
                          type="text"
                          required
                          className="input-field"
                          value={settingsForm.institution_name}
                          onChange={(e) => setSettingsForm({ ...settingsForm, institution_name: e.target.value })}
                          placeholder="Contoh: Ponpes Al Ihsan Baron"
                        />
                      </div>
                    </div>

                    {/* Upload Logo */}
                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '5px' }}>
                        Unggah Logo Aplikasi (PNG / JPG / WEBP, maks 5 MB)
                      </label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleLogoChange}
                          className="input-field"
                          style={{ padding: '6px 10px', fontSize: '12px', flex: 1, minWidth: '180px' }}
                        />
                        {(logoPreviewUrl || settingsForm.logo_url) && (
                          <button
                            type="button"
                            onClick={handleResetLogo}
                            className="btn-secondary"
                            style={{ fontSize: '12px', padding: '7px 12px', whiteSpace: 'nowrap' }}
                          >
                            <RotateCcw size={13} />
                            <span>Reset Logo</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Upload Login Background */}
                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '5px' }}>
                        Gambar Latar Panel Kiri Halaman Login (Opsional, maks 5 MB)
                      </label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleLoginBgChange}
                          className="input-field"
                          style={{ padding: '6px 10px', fontSize: '12px', flex: 1, minWidth: '180px' }}
                        />
                        {(loginBgPreviewUrl || settingsForm.login_bg_url) && (
                          <button
                            type="button"
                            onClick={handleResetLoginBg}
                            className="btn-secondary"
                            style={{ fontSize: '12px', padding: '7px 12px', whiteSpace: 'nowrap' }}
                          >
                            <RotateCcw size={13} />
                            <span>Hapus Latar</span>
                          </button>
                        )}
                      </div>
                      <p style={{ fontSize: '11px', color: '#64748B', margin: '4px 0 0 0' }}>
                        Overlay navy transparan diterapkan otomatis agar teks pada halaman login tetap jelas terbaca.
                      </p>
                    </div>
                  </div>
                </div>

                {/* KOLOM KANAN: Identitas Lab + Pejabat Penandatangan Dokumen */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {/* Card 2: Identitas Lembaga & Laboratorium */}
                  <div className="card anim-fade-in" style={{ padding: '22px 24px', borderRadius: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                      <div
                        style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '9px',
                          backgroundColor: '#ECFDF5',
                          color: '#059669',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Building size={18} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: '15.5px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                          Identitas Lembaga &amp; Laboratorium
                        </h3>
                        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                          Nama unit lab dan kota penetapan tanggal pada berkas resmi.
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '5px' }}>
                          Nama Laboratorium *
                        </label>
                        <input
                          type="text"
                          required
                          className="input-field"
                          value={settingsForm.lab_name}
                          onChange={(e) => setSettingsForm({ ...settingsForm, lab_name: e.target.value })}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '5px' }}>
                          Kota Lokasi Dokumen *
                        </label>
                        <input
                          type="text"
                          required
                          className="input-field"
                          value={settingsForm.lab_location}
                          onChange={(e) => setSettingsForm({ ...settingsForm, lab_location: e.target.value })}
                          placeholder="Contoh: Bogor"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Pejabat Penandatangan Dokumen Resmi */}
                  <div className="card anim-fade-in" style={{ padding: '22px 24px', borderRadius: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <div
                        style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '9px',
                          backgroundColor: '#F5F3FF',
                          color: '#7C3AED',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <UserCheck size={18} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: '15.5px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                          Pejabat Penandatangan Laporan Resmi
                        </h3>
                        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                          Referensi NIP/jabatan &amp; nama cadangan bila akun peran belum tersedia.
                        </p>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                        gap: '14px',
                        marginTop: '14px',
                      }}
                    >
                      {/* Teknisi */}
                      <div style={{ backgroundColor: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                        <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--electric-blue)', textTransform: 'uppercase', marginBottom: '10px' }}>
                          1. Teknisi Lab (Verifikator)
                        </div>
                        <div style={{ marginBottom: '10px' }}>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                            Nama Lengkap Teknisi *
                          </label>
                          <input
                            type="text"
                            required
                            className="input-field"
                            value={settingsForm.teknisi_name}
                            onChange={(e) => setSettingsForm({ ...settingsForm, teknisi_name: e.target.value })}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                            NIP / Nomor Identitas
                          </label>
                          <input
                            type="text"
                            className="input-field"
                            value={settingsForm.teknisi_nip}
                            onChange={(e) => setSettingsForm({ ...settingsForm, teknisi_nip: e.target.value })}
                          />
                        </div>
                      </div>

                      {/* Kepala Lab / Pimpinan */}
                      <div style={{ backgroundColor: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                        <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#7C3AED', textTransform: 'uppercase', marginBottom: '10px' }}>
                          2. Kepala Lab (Penyetuju)
                        </div>
                        <div style={{ marginBottom: '10px' }}>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                            Nama Lengkap Kepala Lab *
                          </label>
                          <input
                            type="text"
                            required
                            className="input-field"
                            value={settingsForm.kepala_lab_name}
                            onChange={(e) => setSettingsForm({ ...settingsForm, kepala_lab_name: e.target.value })}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                            Jabatan / Satuan Kerja
                          </label>
                          <input
                            type="text"
                            className="input-field"
                            value={settingsForm.kepala_lab_title}
                            onChange={(e) => setSettingsForm({ ...settingsForm, kepala_lab_title: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Bar Full-Width */}
              {isAdmin && (
                <div
                  className="card"
                  style={{
                    padding: '14px 20px',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    Perubahan logo, judul, dan latar login langsung diterapkan ke seluruh sistem setelah disimpan.
                  </span>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={fetchSettings}
                      className="btn-secondary"
                      disabled={savingSettings}
                      style={{ padding: '9px 16px', fontSize: '13px' }}
                    >
                      <RotateCcw size={14} />
                      <span>Batal / Muat Ulang</span>
                    </button>
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="btn-primary"
                      style={{ padding: '9px 22px', fontSize: '13px', fontWeight: 600 }}
                    >
                      <Save size={15} />
                      <span>{savingSettings ? 'Menyimpan...' : 'Simpan Pengaturan Sistem'}</span>
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
};

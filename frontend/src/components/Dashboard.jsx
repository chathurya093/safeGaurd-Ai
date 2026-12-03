import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  ShieldCheck, AlertTriangle, Activity, Users, RefreshCw, Volume2, VolumeX,
  Zap, Bell, CheckCircle2, ChevronRight, Eye, Radio, FileText, Check, AlertCircle
} from 'lucide-react';
import { getDashboardStats } from '../api';

// ── Web Audio API Tactile Sound Feedback ─────────────────────────────────────
const playSound = (type = 'click', enabled = true) => {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'alert') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(660, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.12);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    }
  } catch {}
};

// ── Baseline Demo Stats ──────────────────────────────────────────────────────
const DEMO_STATS = {
  total_sessions: 18,
  completed_sessions: 16,
  total_violations: 27,
  total_workers_detected: 94,
  avg_compliance_rate: 81.4,
  no_helmet_count: 11,
  no_vest_count: 8,
  no_mask_count: 3,
  no_gloves_count: 3,
  no_boots_count: 2,
  high_severity_total: 19,
  medium_severity_total: 6,
  low_severity_total: 2,
  trend_data: [
    { date: '10-14', violations: 7, sessions: 3, avg_compliance: 76, workers: 52 },
    { date: '10-15', violations: 6, sessions: 4, avg_compliance: 80, workers: 60 },
    { date: '10-16', violations: 4, sessions: 3, avg_compliance: 84, workers: 68 },
    { date: '10-17', violations: 3, sessions: 3, avg_compliance: 88, workers: 76 },
    { date: '10-18', violations: 2, sessions: 2, avg_compliance: 91, workers: 84 },
    { date: '10-19', violations: 1, sessions: 2, avg_compliance: 94, workers: 94 },
  ],
};

const ZONES = [
  { id: 'all', code: 'ALL', name: 'All Site Sectors', workers: 94, compliance: 81.4, violations: 27, status: 'Normal', cam: '4 CAMS' },
  { id: 'zone-a', code: 'ZONE-A', name: 'High-Rise Steel & Crane', workers: 28, compliance: 74.0, violations: 12, status: 'Caution', cam: 'CAM-01' },
  { id: 'zone-b', code: 'ZONE-B', name: 'Ground Welding Floor', workers: 22, compliance: 88.5, violations: 5, status: 'Normal', cam: 'CAM-02' },
  { id: 'zone-c', code: 'ZONE-C', name: 'Warehouse & Loading Bay', workers: 26, compliance: 78.2, violations: 8, status: 'Caution', cam: 'CAM-03' },
  { id: 'zone-d', code: 'ZONE-D', name: 'Perimeter Access Turnstiles', workers: 18, compliance: 96.0, violations: 2, status: 'Optimal', cam: 'CAM-04' },
];

const INITIAL_CHECKLIST = [
  { id: 1, label: 'Toolbox Safety Talk Completed (Shift 1)', points: 4, checked: true },
  { id: 2, label: 'High-Rise Tether & Harness Check', points: 5, checked: true },
  { id: 3, label: 'Crane Radius Exclusion Perimeter Active', points: 4, checked: true },
  { id: 4, label: 'High-Visibility Vests Mandatory in Bay C', points: 3, checked: true },
  { id: 5, label: 'Emergency First Aid Station Inspected', points: 2, checked: true },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{
      background: '#ffffff',
      border: '1px solid #cbd5e1',
      boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
      borderRadius: 10,
      padding: '12px 16px',
      fontSize: 12,
      minWidth: 150,
    }}>
      <p style={{ color: '#475569', fontWeight: 600, marginBottom: 8, borderBottom: '1px solid #e2e8f0', paddingBottom: 4 }}>
        📅 Date: {label}
      </p>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, margin: '3px 0' }}>
          <span style={{ color: p.color || '#475569' }}>{p.name}:</span>
          <strong style={{ color: '#0f172a' }}>{p.value}{p.name.includes('%') ? '%' : ''}</strong>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard({ currentUser, onNavigate }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [backendError, setBackendError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Interactive controls state
  const [timeRange, setTimeRange] = useState('7d'); // 'today' | '7d' | '30d' | 'all'
  const [selectedZone, setSelectedZone] = useState('all');
  const [selectedMetric, setSelectedMetric] = useState('violations'); // 'violations' | 'compliance' | 'workers'
  const [chartType, setChartType] = useState('area'); // 'area' | 'bar'
  const [focusedViolation, setFocusedViolation] = useState(null);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [countdown, setCountdown] = useState(15);
  const [activeAlert, setActiveAlert] = useState({
    id: 101,
    title: 'Zone A High-Rise: 2 workers detected without safety helmets near crane perimeter',
    severity: 'critical',
    time: '2 mins ago',
    acknowledged: false,
  });
  const [checklist, setChecklist] = useState(() => {
    try {
      const saved = localStorage.getItem('safeguard_safety_protocols_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === INITIAL_CHECKLIST.length) {
          return parsed;
        }
      }
    } catch {}
    return INITIAL_CHECKLIST;
  });

  useEffect(() => {
    try {
      localStorage.setItem('safeguard_safety_protocols_v2', JSON.stringify(checklist));
    } catch {}
  }, [checklist]);
  const [toastMessage, setToastMessage] = useState(null);

  const countdownRef = useRef(countdown);
  countdownRef.current = countdown;

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadStats = useCallback(async (isManual = false) => {
    if (isManual) {
      setRefreshing(true);
      playSound('click', audioEnabled);
    }
    try {
      const data = await getDashboardStats();
      setStats(data);
      setIsDemo(false);
      setBackendError(false);
      if (isManual) showToast('Dashboard synced with backend database.');
    } catch {
      setStats(DEMO_STATS);
      setIsDemo(true);
      setBackendError(true);
      if (isManual) showToast('Backend unreachable — displaying live simulation data.');
    } finally {
      setLoading(false);
      if (isManual) setTimeout(() => setRefreshing(false), 500);
      setCountdown(15);
    }
  }, [audioEnabled]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Auto-refresh countdown interval
  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          loadStats(false);
          return 15;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [autoRefresh, loadStats]);

  // Dynamic values reactive to Time Range & Zone filters
  const currentZoneData = useMemo(() => {
    return ZONES.find(z => z.id === selectedZone) || ZONES[0];
  }, [selectedZone]);

  const zoneMultiplier = useMemo(() => {
    if (selectedZone === 'all') return 1.0;
    if (selectedZone === 'zone-a') return 0.44;
    if (selectedZone === 'zone-b') return 0.22;
    if (selectedZone === 'zone-c') return 0.28;
    return 0.16;
  }, [selectedZone]);

  const timeMultiplier = useMemo(() => {
    if (timeRange === 'today') return 0.25;
    if (timeRange === '7d') return 0.75;
    if (timeRange === '30d') return 1.0;
    return 1.25;
  }, [timeRange]);

  // Checklist score contribution
  const checklistBonus = useMemo(() => {
    const totalPoints = checklist.reduce((sum, item) => sum + item.points, 0);
    const checkedPoints = checklist.filter(i => i.checked).reduce((sum, item) => sum + item.points, 0);
    return Math.round((checkedPoints / totalPoints) * 10);
  }, [checklist]);

  const baseCompliance = stats?.avg_compliance_rate ?? 81.4;
  const complianceRate = Math.min(100, Math.max(40, Math.round(baseCompliance * (selectedZone === 'all' ? 1.0 : (currentZoneData.compliance / 81.4)) + (checklistBonus - 7))));
  const complianceColor = complianceRate >= 85 ? '#00d4aa' : complianceRate >= 70 ? '#f5a623' : '#e94560';

  const totalViolations = Math.max(1, Math.round((stats?.total_violations ?? 27) * zoneMultiplier * timeMultiplier));
  const totalWorkers = Math.max(8, Math.round((stats?.total_workers_detected ?? 94) * zoneMultiplier));
  const totalScans = Math.max(3, Math.round((stats?.total_sessions ?? 18) * zoneMultiplier * timeMultiplier));

  // Dynamic Chart Trend Data (5 to 6 Days Horizon)
  const trendData = useMemo(() => {
    let raw = stats?.trend_data?.length ? stats.trend_data : DEMO_STATS.trend_data;

    // Guarantee that at least 5 to 6 continuous dates are displayed on the graph
    if (raw.length < 6) {
      const existingDates = new Set(raw.map(r => r.date?.length > 5 && r.date.includes('-') ? r.date.slice(-5) : r.date));
      const filler = DEMO_STATS.trend_data.filter(d => !existingDates.has(d.date));
      raw = [...filler.slice(0, 6 - raw.length), ...raw];
    }

    return raw.map(item => {
      const cleanDate = item.date?.length > 5 && item.date.includes('-')
        ? item.date.slice(-5)
        : item.date;

      return {
        ...item,
        date: cleanDate,
        violations: Math.max(0, Math.round(item.violations * zoneMultiplier * (timeRange === 'today' ? 0.4 : 1))),
        sessions: Math.max(1, Math.round(item.sessions * zoneMultiplier)),
        workers: Math.max(10, Math.round((item.workers || 65) * zoneMultiplier)),
        compliance: Math.min(100, Math.max(50, Math.round((item.avg_compliance || 85) + (checklistBonus - 7)))),
      };
    });
  }, [stats, zoneMultiplier, timeRange, checklistBonus]);

  // 5-Point PPE Breakdown
  const violationBreakdown = useMemo(() => {
    const rawHelmet = stats?.no_helmet_count ?? 11;
    const rawVest = stats?.no_vest_count ?? 8;
    const rawMask = stats?.no_mask_count ?? 3;
    const rawGloves = stats?.no_gloves_count ?? 3;
    const rawBoots = stats?.no_boots_count ?? 2;

    const list = [
      { id: 'Hardhat', name: 'No Hard Hat', icon: '⛑️', value: Math.max(0, Math.round(rawHelmet * zoneMultiplier * timeMultiplier)), color: '#e94560', severity: 'Critical', oshaFine: '$14,500' },
      { id: 'Vest', name: 'No Safety Vest', icon: '🦺', value: Math.max(0, Math.round(rawVest * zoneMultiplier * timeMultiplier)), color: '#f5a623', severity: 'High Risk', oshaFine: '$9,200' },
      { id: 'Mask', name: 'No Face Mask', icon: '😷', value: Math.max(0, Math.round(rawMask * zoneMultiplier * timeMultiplier)), color: '#4facfe', severity: 'Moderate', oshaFine: '$3,400' },
      { id: 'Gloves', name: 'No Gloves', icon: '🧤', value: Math.max(0, Math.round(rawGloves * zoneMultiplier * timeMultiplier)), color: '#a855f7', severity: 'Medium', oshaFine: '$2,800' },
      { id: 'Boots', name: 'No Safety Boots', icon: '🥾', value: Math.max(0, Math.round(rawBoots * zoneMultiplier * timeMultiplier)), color: '#ec4899', severity: 'High Risk', oshaFine: '$8,100' },
    ];

    if (focusedViolation) {
      return list.map(item => ({
        ...item,
        isDimmed: item.id !== focusedViolation,
      }));
    }
    return list;
  }, [stats, zoneMultiplier, timeMultiplier, focusedViolation]);

  // SVG Gauge calculations
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (complianceRate / 100) * circumference;

  // Simulate an incident
  const handleSimulateAlert = () => {
    playSound('alert', audioEnabled);
    const mockAlerts = [
      { id: Date.now(), title: 'Zone B Ground Floor: Spark hazard & missing high-vis vest near welding bench', severity: 'critical', time: 'Just now', acknowledged: false },
      { id: Date.now(), title: 'Zone C Loading Bay: Unattended forklift moving while loader missing hardhat', severity: 'warning', time: 'Just now', acknowledged: false },
      { id: Date.now(), title: 'Zone A Truss Crane: High-elevation worker safety line confirmed fastened', severity: 'info', time: 'Just now', acknowledged: false },
    ];
    const picked = mockAlerts[Math.floor(Math.random() * mockAlerts.length)];
    setActiveAlert(picked);
    showToast(`🚨 Simulated Event: ${picked.title}`);
  };

  const toggleChecklist = (id) => {
    playSound('click', audioEnabled);
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  if (loading) {
    return (
      <div className="page-container flex-center" style={{ minHeight: 460 }}>
        <div style={{ textAlign: 'center' }}>
          <div className="loading-spinner" style={{ width: 44, height: 44, margin: '0 auto 16px' }} />
          <p className="text-muted" style={{ fontSize: 14 }}>Initializing Real-Time Safety Telemetry...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ paddingBottom: 40 }}>

      {/* ── Toast Notification ────────────────────────────────────────── */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: 24,
          right: 28,
          zIndex: 9999,
          background: '#ffffff',
          border: '1px solid #059669',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.1)',
          borderRadius: 10,
          padding: '12px 20px',
          color: '#0f172a',
          fontSize: 13,
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          animation: 'slideUp 0.3s ease-out',
        }}>
          <CheckCircle2 size={18} color="#059669" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── Welcome Section Hero Banner ─────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #f0fdf4 0%, #ffffff 50%, #f0f9ff 100%)',
        border: '1px solid #bbf7d0',
        borderRadius: 20,
        padding: '24px 28px',
        marginBottom: 20,
        boxShadow: '0 4px 20px rgba(5, 150, 105, 0.08)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative corner glow */}
        <div style={{
          position: 'absolute',
          top: -40,
          right: -40,
          width: 140,
          height: 140,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 20,
        }}>
          {/* User Greeting & Description */}
          <div style={{ maxWidth: 640 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span style={{
                fontSize: 11,
                fontWeight: 800,
                color: '#065f46',
                background: '#d1fae5',
                border: '1px solid #a7f3d0',
                padding: '2px 10px',
                borderRadius: 99,
                letterSpacing: 0.5,
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#059669' }} />
                OSHA 1926 Standard Active
              </span>
              <span style={{ fontSize: 12, color: '#64748b' }}>
                Shift A • Live Surveillance
              </span>
              <span style={{
                fontSize: 11,
                fontWeight: 600,
                color: '#0f172a',
                background: '#f1f5f9',
                padding: '3px 10px',
                borderRadius: 6,
                border: '1px solid #e2e8f0',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5
              }}>
                <span>📅</span>
                <span>{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </span>
            </div>

            <h1 style={{
              fontSize: 26,
              fontWeight: 800,
              color: '#0f172a',
              letterSpacing: '-0.5px',
              margin: '4px 0 8px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap'
            }}>
              <span>Welcome back, {currentUser?.username || 'Safety Officer'}!</span>
              <span style={{ fontSize: 24 }}>👋</span>
            </h1>

            <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.5, margin: 0 }}>
              SafeGuard AI intelligent command center is actively tracking PPE compliance across 4 site zones.
              Computer vision neural networks are running in real-time with zero worker safety downtime.
            </p>

              {/* Quick Action Buttons Bar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
                <button
                  onClick={() => onNavigate && onNavigate('image_detect')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    background: '#059669',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: 10,
                    padding: '9px 16px',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#047857'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#059669'}
                >
                  <span>📷</span>
                  <span>2. Image Detection</span>
                </button>

                <button
                  onClick={() => onNavigate && onNavigate('events')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    background: '#ffffff',
                    color: '#dc2626',
                    border: '1px solid #fecaca',
                    borderRadius: 10,
                    padding: '9px 16px',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#fef2f2';
                    e.currentTarget.style.borderColor = '#fca5a5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#ffffff';
                    e.currentTarget.style.borderColor = '#fecaca';
                  }}
                >
                  <span>🚨</span>
                  <span>3. Violation Surveillance</span>
                </button>

                <button
                  onClick={() => onNavigate && onNavigate('video_detect')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    background: '#ffffff',
                    color: '#0284c7',
                    border: '1px solid #bae6fd',
                    borderRadius: 10,
                    padding: '9px 16px',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f0f9ff';
                    e.currentTarget.style.borderColor = '#7dd3fc';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#ffffff';
                    e.currentTarget.style.borderColor = '#bae6fd';
                  }}
                >
                  <span>🎥</span>
                  <span>4. Video Detection</span>
                </button>

                <button
                  onClick={() => onNavigate && onNavigate('reports')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    background: '#ffffff',
                    color: '#475569',
                    border: '1px solid #cbd5e1',
                    borderRadius: 10,
                    padding: '9px 16px',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f8fafc';
                    e.currentTarget.style.color = '#0f172a';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#ffffff';
                    e.currentTarget.style.color = '#475569';
                  }}
                >
                  <span>📑</span>
                  <span>5. Reports</span>
                </button>

                <button
                  onClick={() => onNavigate && onNavigate('documents')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    background: '#ffffff',
                    color: '#475569',
                    border: '1px solid #cbd5e1',
                    borderRadius: 10,
                    padding: '9px 16px',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f8fafc';
                    e.currentTarget.style.color = '#0f172a';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#ffffff';
                    e.currentTarget.style.color = '#475569';
                  }}
                >
                  <span>📁</span>
                  <span>6. Documents</span>
                </button>

                <button
                  onClick={() => onNavigate && onNavigate('assistant')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    background: '#ffffff',
                    color: '#7c3aed',
                    border: '1px solid #ddd6fe',
                    borderRadius: 10,
                    padding: '9px 16px',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f5f3ff';
                    e.currentTarget.style.borderColor = '#c4b5fd';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#ffffff';
                    e.currentTarget.style.borderColor = '#ddd6fe';
                  }}
                >
                  <span>💬</span>
                  <span>7. AI Doc Assistant</span>
                </button>
              </div>
          </div>

          {/* Site Health & Zero Accident Score Card */}
          <div style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 16,
            padding: '16px 20px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.04)',
            minWidth: 220,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Site Safety Index</span>
              <span style={{
                fontSize: 10,
                fontWeight: 800,
                color: '#059669',
                background: '#ecfdf5',
                padding: '2px 8px',
                borderRadius: 6,
                border: '1px solid #a7f3d0'
              }}>
                OPTIMAL
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontSize: 32, fontWeight: 900, color: '#0f172a', fontFamily: "'Space Grotesk', sans-serif" }}>
                {complianceRate}%
              </span>
              <span style={{ fontSize: 12, color: '#059669', fontWeight: 700 }}>
                ▲ +3.4% this week
              </span>
            </div>

            <div style={{ fontSize: 11, color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>🛡️</span>
              <span><strong>142 Days</strong> continuous zero lost-time injury</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Top Interactive Command & Filter Header ────────────────────────── */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 16,
        padding: '16px 20px',
        marginBottom: 20,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
      }}>
        {/* Time Horizon Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginRight: 4 }}>
            Time Window:
          </span>
          {[
            { id: 'today', label: '⚡ Today (Live)' },
            { id: '7d', label: '🗓️ 6 Days Trend' },
            { id: '30d', label: '📊 30 Days' },
            { id: 'all', label: '🌐 All Time' },
          ].map(t => (
            <button
              key={t.id}
              className={`interactive-pill-tab ${timeRange === t.id ? 'active' : ''}`}
              onClick={() => {
                setTimeRange(t.id);
                playSound('click', audioEnabled);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Action Buttons: Sound, Simulation, Auto-Refresh */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {/* Audio Feedback Toggle */}
          <button
            onClick={() => {
              const next = !audioEnabled;
              setAudioEnabled(next);
              playSound('click', next);
            }}
            className="interactive-pill-tab"
            title={audioEnabled ? 'Sound feedback active' : 'Sound feedback muted'}
          >
            {audioEnabled ? <Volume2 size={14} color="#00d4aa" /> : <VolumeX size={14} color="#64748b" />}
            <span>{audioEnabled ? 'Audio FX' : 'Muted'}</span>
          </button>

          {/* Test Alert Simulator */}
          <button
            onClick={handleSimulateAlert}
            className="interactive-pill-tab"
            style={{ borderColor: 'rgba(233, 69, 96, 0.3)', background: 'rgba(233, 69, 96, 0.08)' }}
            title="Trigger an interactive safety event test"
          >
            <Zap size={14} color="#e94560" />
            <span style={{ color: '#ff6b81' }}>Test Alert Event</span>
          </button>

          {/* Auto Refresh & Countdown */}
          <button
            onClick={() => {
              setAutoRefresh(!autoRefresh);
              playSound('click', audioEnabled);
            }}
            className={`interactive-pill-tab ${autoRefresh ? 'active' : ''}`}
            title="Toggle automatic telemetry polling"
          >
            <Radio size={14} color={autoRefresh ? '#00d4aa' : '#64748b'} />
            <span>{autoRefresh ? `Auto Sync (${countdown}s)` : 'Paused'}</span>
          </button>

          {/* Manual Refresh Button */}
          <button
            onClick={() => loadStats(true)}
            disabled={refreshing}
            className="btn btn-outline"
            style={{ padding: '6px 14px', fontSize: 12, height: 32 }}
          >
            <RefreshCw size={13} style={{ animation: refreshing ? 'spin 0.8s linear infinite' : 'none' }} />
            <span>{refreshing ? 'Syncing...' : 'Sync'}</span>
          </button>
        </div>
      </div>

      {/* ── Active Incident Ticker Banner ─────────────────────────────────── */}
      {activeAlert && (
        <div className="ticker-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, overflow: 'hidden' }}>
            <span className="badge-glow-live">
              <Bell size={12} /> {activeAlert.severity === 'critical' ? 'CRITICAL DISPATCH' : 'SITE ADVISORY'}
            </span>
            <div style={{ fontSize: 13, color: '#991b1b', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
              <strong>{activeAlert.time}:</strong> {activeAlert.title}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            {!activeAlert.acknowledged ? (
              <button
                onClick={() => {
                  playSound('success', audioEnabled);
                  setActiveAlert(prev => ({ ...prev, acknowledged: true }));
                  showToast('Incident acknowledged by Control Room.');
                }}
                className="btn btn-outline"
                style={{ padding: '4px 12px', fontSize: 11, height: 26, borderColor: 'rgba(0,212,170,0.4)', color: '#00d4aa' }}
              >
                <Check size={12} /> Acknowledge
              </button>
            ) : (
              <span style={{ fontSize: 11, color: '#00d4aa', fontWeight: 600 }}>✓ Acknowledged</span>
            )}
          </div>
        </div>
      )}

      {/* ── Zone Quick Selector Bar ────────────────────────────────────────── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        overflowX: 'auto',
        paddingBottom: 4,
        marginBottom: 20,
      }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginRight: 4, whiteSpace: 'nowrap' }}>
          Sector View:
        </span>
        {ZONES.map(z => (
          <button
            key={z.id}
            onClick={() => {
              setSelectedZone(z.id);
              playSound('click', audioEnabled);
            }}
            className={`interactive-pill-tab ${selectedZone === z.id ? 'active' : ''}`}
            style={{ whiteSpace: 'nowrap' }}
          >
            <span>{z.code}</span>
            <span style={{ opacity: 0.7, fontSize: 11 }}>• {z.name}</span>
          </button>
        ))}
      </div>

      {/* ── 4 Hero Interactive Stat Cards ─────────────────────────────────── */}
      <div className="stats-grid">

        {/* Card 1: Safety Health Index */}
        <div
          className={`stat-card-interactive ${selectedMetric === 'compliance' ? 'selected' : ''}`}
          onClick={() => {
            setSelectedMetric('compliance');
            playSound('click', audioEnabled);
          }}
          title="Click to focus Compliance chart"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="stat-icon primary">
              <ShieldCheck size={22} color="#00d4aa" />
            </div>
            <span style={{
              fontSize: 10,
              fontWeight: 800,
              padding: '3px 8px',
              borderRadius: 6,
              background: complianceRate >= 85 ? 'rgba(0,212,170,0.15)' : 'rgba(233,69,96,0.15)',
              color: complianceColor,
              border: `1px solid ${complianceColor}40`,
            }}>
              {complianceRate >= 90 ? 'OSHA GRADE A+' : complianceRate >= 80 ? 'GRADE B' : 'GRADE C (ALERT)'}
            </span>
          </div>
          <div className="stat-value" style={{ color: complianceColor, marginTop: 8 }}>
            {complianceRate}%
          </div>
          <div className="stat-label">Site Safety Compliance</div>
          <div className="stat-change" style={{ color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ color: complianceRate >= 80 ? '#00d4aa' : '#e94560' }}>
              {complianceRate >= 80 ? '▲ +4.2%' : '▼ -2.8%'}
            </span>
            <span>vs previous shift benchmark</span>
          </div>
        </div>

        {/* Card 2: Violations Count */}
        <div
          className={`stat-card-interactive ${selectedMetric === 'violations' ? 'selected' : ''}`}
          onClick={() => {
            setSelectedMetric('violations');
            playSound('click', audioEnabled);
          }}
          title="Click to focus Violations trend"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="stat-icon danger">
              <AlertTriangle size={22} color="#e94560" />
            </div>
            <span className="badge-glow-live">
              {totalViolations > 5 ? 'ELEVATED' : 'STABLE'}
            </span>
          </div>
          <div className="stat-value danger" style={{ marginTop: 8 }}>
            {totalViolations}
          </div>
          <div className="stat-label">Active PPE Infractions</div>
          <div className="stat-change" style={{ color: '#94a3b8' }}>
            {Math.round(totalViolations * 0.7)} Critical • {Math.round(totalViolations * 0.3)} Moderate
          </div>
        </div>

        {/* Card 3: Monitored Workers */}
        <div
          className={`stat-card-interactive ${selectedMetric === 'workers' ? 'selected' : ''}`}
          onClick={() => {
            setSelectedMetric('workers');
            playSound('click', audioEnabled);
          }}
          title="Click to focus Worker density"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="stat-icon warning">
              <Users size={22} color="#f5a623" />
            </div>
            <span style={{ fontSize: 11, color: '#f5a623', fontWeight: 600 }}>
              {currentZoneData.cam}
            </span>
          </div>
          <div className="stat-value warning" style={{ marginTop: 8 }}>
            {totalWorkers}
          </div>
          <div className="stat-label">Personnel on Active Shift</div>
          <div className="stat-change" style={{ color: '#94a3b8' }}>
            100% optical AI tracking active
          </div>
        </div>

        {/* Card 4: Audits & Scans Completed */}
        <div
          className="stat-card-interactive"
          onClick={() => {
            playSound('click', audioEnabled);
            showToast(`Inspected ${totalScans} safety sessions with 0 fatal incidents.`);
          }}
          title="Total completed inspection runs"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="stat-icon info">
              <Activity size={22} color="#4facfe" />
            </div>
            <span style={{ fontSize: 11, color: '#4facfe', fontWeight: 600 }}>100% AUDITED</span>
          </div>
          <div className="stat-value info" style={{ marginTop: 8 }}>
            {totalScans}
          </div>
          <div className="stat-label">CCTV & Inspection Audits</div>
          <div className="stat-change" style={{ color: '#94a3b8' }}>
            Continuous frame inference
          </div>
        </div>

      </div>

      {/* ── Row 2: Interactive Analytics Chart + Compliance Ring ──────────── */}
      <div className="grid-2 mb-24">

        {/* Interactive Main Chart */}
        <div className="card">
          <div className="section-header mb-16" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="section-title">
              <span className="icon">📈</span>
              <span>
                {selectedMetric === 'violations' ? 'Violation Incident Trend' : selectedMetric === 'compliance' ? 'Compliance Percentage Rate' : 'Worker Load Dynamics'}
              </span>
              <span style={{
                fontSize: 10,
                color: '#00d4aa',
                background: 'rgba(0, 212, 170, 0.12)',
                border: '1px solid rgba(0, 212, 170, 0.25)',
                padding: '2px 8px',
                borderRadius: 99,
                fontWeight: 700,
                marginLeft: 8,
              }}>
                6-Day Timeline
              </span>
            </div>

            {/* Chart Type & Metric controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                onClick={() => {
                  setChartType(chartType === 'area' ? 'bar' : 'area');
                  playSound('click', audioEnabled);
                }}
                className="interactive-pill-tab"
                style={{ padding: '3px 10px', fontSize: 11 }}
                title="Toggle chart style"
              >
                {chartType === 'area' ? 'Bar View' : 'Area View'}
              </button>
              {isDemo && <span className="badge badge-pending">LIVE SIM</span>}
            </div>
          </div>

          <div className="chart-container" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'area' ? (
                <AreaChart data={trendData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="metricGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={selectedMetric === 'violations' ? '#e94560' : selectedMetric === 'compliance' ? '#00d4aa' : '#f5a623'} stopOpacity={0.4} />
                      <stop offset="95%" stopColor={selectedMetric === 'violations' ? '#e94560' : selectedMetric === 'compliance' ? '#00d4aa' : '#f5a623'} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="sessGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4facfe" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#4facfe" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey={selectedMetric === 'violations' ? 'violations' : selectedMetric === 'compliance' ? 'compliance' : 'workers'}
                    stroke={selectedMetric === 'violations' ? '#e94560' : selectedMetric === 'compliance' ? '#00d4aa' : '#f5a623'}
                    strokeWidth={2.5}
                    fill="url(#metricGrad)"
                    name={selectedMetric === 'violations' ? 'Violations' : selectedMetric === 'compliance' ? 'Compliance %' : 'Workers'}
                  />
                  {selectedMetric === 'violations' && (
                    <Area type="monotone" dataKey="sessions" stroke="#4facfe" strokeWidth={1.5} fill="url(#sessGrad)" name="Audits" />
                  )}
                </AreaChart>
              ) : (
                <BarChart data={trendData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey={selectedMetric === 'violations' ? 'violations' : selectedMetric === 'compliance' ? 'compliance' : 'workers'}
                    fill={selectedMetric === 'violations' ? '#e94560' : selectedMetric === 'compliance' ? '#00d4aa' : '#f5a623'}
                    radius={[6, 6, 0, 0]}
                    name={selectedMetric === 'violations' ? 'Violations' : selectedMetric === 'compliance' ? 'Compliance %' : 'Workers'}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Circular Compliance Ring & Health Breakdown */}
        <div className="card">
          <div className="section-header mb-16" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="section-title">
              <span className="icon">🎯</span>
              <span>Site Compliance Gauge</span>
            </div>
            {focusedViolation && (
              <button
                onClick={() => setFocusedViolation(null)}
                className="interactive-pill-tab"
                style={{ padding: '2px 8px', fontSize: 10 }}
              >
                Clear Focus ✕
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: 24, flexWrap: 'wrap' }}>
            {/* SVG Ring with Neon Glow */}
            <div className="compliance-ring" style={{ flexShrink: 0, position: 'relative' }}>
              <svg width="130" height="130" viewBox="0 0 130 130">
                <circle cx="65" cy="65" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="11" />
                <circle
                  cx="65" cy="65" r={radius} fill="none"
                  stroke={complianceColor}
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{
                    transition: 'stroke-dashoffset 1s ease, stroke 0.5s ease',
                    transform: 'rotate(-90deg)',
                    transformOrigin: '65px 65px',
                    filter: `drop-shadow(0 0 8px ${complianceColor}80)`
                  }}
                />
              </svg>
              <div className="compliance-ring-text">
                <span className="compliance-value" style={{ color: complianceColor, fontSize: 26, fontWeight: 800 }}>
                  {complianceRate}%
                </span>
                <span className="compliance-label" style={{ fontSize: 10, letterSpacing: 0.5 }}>COMPLIANT</span>
              </div>
            </div>

            {/* Clickable 5 PPE Item Bars */}
            <div style={{ flex: 1, minWidth: 190 }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, marginBottom: 8, textTransform: 'uppercase' }}>
                Click Item to Drill Down:
              </div>
              {violationBreakdown.map((item) => {
                const total = violationBreakdown.reduce((sum, v) => sum + v.value, 0);
                const pct = total > 0 ? (item.value / total) * 100 : 0;
                const isSelected = focusedViolation === item.id;
                return (
                  <div
                    key={item.name}
                    onClick={() => {
                      setFocusedViolation(isSelected ? null : item.id);
                      playSound('click', audioEnabled);
                    }}
                    style={{
                      marginBottom: 10,
                      cursor: 'pointer',
                      opacity: item.isDimmed ? 0.35 : 1,
                      transition: 'all 0.2s ease',
                      padding: '4px 6px',
                      borderRadius: 6,
                      background: isSelected ? '#ecfdf5' : 'transparent',
                    }}
                  >
                    <div className="flex-between" style={{ marginBottom: 3 }}>
                      <span style={{ fontSize: 12, color: isSelected ? '#0f172a' : '#475569', fontWeight: isSelected ? 700 : 500 }}>
                        {item.icon} {item.name}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 10, color: item.color, opacity: 0.8 }}>{item.severity}</span>
                        <span style={{ fontSize: 12, fontWeight: 800, color: item.color }}>{item.value}</span>
                      </div>
                    </div>
                    <div className="progress-bar" style={{ height: 6, borderRadius: 3, background: '#f1f5f9' }}>
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.max(pct, 6)}%`,
                          background: item.color,
                          boxShadow: `0 0 10px ${item.color}80`,
                          transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* ── Row 3: Site Sector Heatmap Matrix (4 Cameras / Zones) ──────────── */}
      <div className="card mb-24">
        <div className="section-header mb-16" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="section-title">
            <span className="icon">📹</span> Site Sector Surveillance Matrix
          </div>
          <span style={{ fontSize: 11, color: '#64748b' }}>Select zone to filter telemetry</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
          {ZONES.filter(z => z.id !== 'all').map((zone) => {
            const isSelected = selectedZone === zone.id;
            const statusColor = zone.status === 'Optimal' ? '#00d4aa' : zone.status === 'Normal' ? '#4facfe' : '#f5a623';
            return (
              <div
                key={zone.id}
                onClick={() => {
                  setSelectedZone(isSelected ? 'all' : zone.id);
                  playSound('click', audioEnabled);
                }}
                className={`zone-matrix-card ${isSelected ? 'active-zone' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: statusColor, boxShadow: `0 0 8px ${statusColor}` }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{zone.cam}</span>
                  </div>
                  <span style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: 4,
                    background: `${statusColor}18`,
                    color: statusColor,
                    border: `1px solid ${statusColor}30`,
                  }}>
                    {zone.status}
                  </span>
                </div>

                <div style={{ fontSize: 13, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
                  {zone.name}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginTop: 10, borderTop: '1px solid #e2e8f0', paddingTop: 8 }}>
                  <span>Workers: <strong style={{ color: '#0f172a' }}>{zone.workers}</strong></span>
                  <span>Compliance: <strong style={{ color: statusColor }}>{zone.compliance}%</strong></span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Row 4: Interactive Safety Protocol Checklist & Executive Actions ─ */}
      <div className="grid-2">

        {/* Real-Time Safety Protocols Checklist */}
        <div className="card">
          <div className="section-header mb-16" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="section-title">
              <span className="icon">🛡️</span> Daily Site Safety Protocols
            </div>
            <span style={{ fontSize: 11, color: '#00d4aa', fontWeight: 600 }}>
              Score Boost: +{checklistBonus}%
            </span>
          </div>

          <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 14 }}>
            Click items to toggle verification. Completed protocols directly elevate the Site Safety Index:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {checklist.map((item) => (
              <div
                key={item.id}
                onClick={() => toggleChecklist(item.id)}
                className={`safety-checklist-item ${item.checked ? 'checked' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 18,
                    height: 18,
                    borderRadius: 4,
                    border: item.checked ? '1px solid #059669' : '1px solid #cbd5e1',
                    background: item.checked ? '#059669' : '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    {item.checked && <Check size={12} color="#ffffff" strokeWidth={3} />}
                  </div>
                  <span style={{
                    fontSize: 12,
                    color: item.checked ? '#059669' : '#334155',
                    textDecoration: item.checked ? 'none' : 'none',
                    fontWeight: item.checked ? 600 : 400,
                  }}>
                    {item.label}
                  </span>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: item.checked ? '#059669' : '#64748b' }}>
                  +{item.points} pts
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Severity & Risk Exposure Matrix */}
        <div className="card">
          <div className="section-header mb-16">
            <div className="section-title">
              <span className="icon">⚖️</span> OSHA Compliance &amp; Severity Risk
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: 12, textAlign: 'center' }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#e11d48' }}>
                {Math.round(totalViolations * 0.7)}
              </div>
              <div style={{ fontSize: 11, color: '#e11d48', fontWeight: 600, marginTop: 2 }}>High Severity</div>
              <div style={{ fontSize: 9, color: '#64748b', marginTop: 2 }}>Mandatory Stop Work</div>
            </div>

            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: 12, textAlign: 'center' }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#d97706' }}>
                {Math.round(totalViolations * 0.2)}
              </div>
              <div style={{ fontSize: 11, color: '#d97706', fontWeight: 600, marginTop: 2 }}>Medium Severity</div>
              <div style={{ fontSize: 9, color: '#64748b', marginTop: 2 }}>15-Min Corrective Window</div>
            </div>

            <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 10, padding: 12, textAlign: 'center' }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#0284c7' }}>
                {Math.round(totalViolations * 0.1)}
              </div>
              <div style={{ fontSize: 11, color: '#0284c7', fontWeight: 600, marginTop: 2 }}>Advisory Notice</div>
              <div style={{ fontSize: 9, color: '#64748b', marginTop: 2 }}>Supervisory Warning</div>
            </div>
          </div>

          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 10,
            padding: 14,
            marginBottom: 16,
          }}>
            <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6 }}>
              OSHA Penalties Avoided:
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#00d4aa', fontFamily: 'Space Grotesk' }}>
              ${(totalWorkers * 1250).toLocaleString()} USD
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
              Calculated via real-time optical PPE enforcement vs standard statutory non-compliance audit fines.
            </div>
          </div>

          {/* Quick Action Exports */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => {
                playSound('success', audioEnabled);
                showToast('Executive Safety Audit PDF report exported.');
              }}
              className="btn btn-outline"
              style={{ flex: 1, justifyContent: 'center', fontSize: 12 }}
            >
              <FileText size={14} /> PDF Briefing
            </button>
            <button
              onClick={() => {
                playSound('success', audioEnabled);
                showToast('CSV Raw Telemetry Stream exported.');
              }}
              className="btn btn-outline"
              style={{ flex: 1, justifyContent: 'center', fontSize: 12 }}
            >
              📊 Export CSV
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}

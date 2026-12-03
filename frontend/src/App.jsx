import { useState, useEffect } from 'react';
import MainDashboard from './components/MainDashboard';
import Dashboard from './components/Dashboard';
import LiveCCTV from './components/LiveCCTV';
import ViolationDashboard from './components/ViolationDashboard';
import Detect from './components/Detect';
import History from './components/History';
import Login from './components/Login';
import DocUpload from './components/DocUpload';
import AiAssistant from './components/AiAssistant';
import SecurityBackup from './components/SecurityBackup';
import { checkHealth } from './api';
import { m2api } from './services/m2api';

const NAV_ITEMS = [
  { id: 'main_dashboard', icon: '📊', label: 'Dashboard' },
  { id: 'dashboard', icon: '🏠', label: '1. Home' },
  { id: 'image_detect', icon: '📷', label: '2. Image Detection' },
  { id: 'events', icon: '🚨', label: '3. Violation Surveillance' },
  { id: 'video_detect', icon: '🎥', label: '4. Video Detection' },
  { id: 'reports', icon: '📑', label: '5. Reports' },
  { id: 'documents', icon: '📁', label: '6. Documents' },
];

const SECONDARY_NAV_ITEMS = [
  { id: 'assistant', icon: '💬', label: '7. AI Doc Assistant' },
];

const PAGE_TITLES = {
  main_dashboard: { title: 'SafeGuard AI — Dashboard', subtitle: 'Central command portal, intelligent safety analytics & quick operational launchpad' },
  dashboard: { title: '1. Home', subtitle: 'Site safety overview, live telemetry & key performance metrics' },
  image_detect: { title: '2. Image Detection', subtitle: 'High-Resolution Visual PPE Inspection & Neural Network Validation' },
  events: { title: '3. Violation Surveillance', subtitle: 'Control Room Live Events & Site Surveillance' },
  video_detect: { title: '4. Video Detection', subtitle: 'Multi-Stream CCTV Surveillance Matrix & Real-Time Video AI Inference' },
  reports: { title: '5. Reports & Incident History', subtitle: 'Historical PPE Compliance Logs, Audit Summaries, PDF & CSV Exports' },
  documents: { title: '6. Documents & Knowledge Base', subtitle: 'Enterprise Ingestion, Whitelist Validation, SHA-256 & OCR Extraction' },
  assistant: { title: '7. AI Document Intelligence Assistant', subtitle: 'Milestone 2 Grounded Q&A with Verbatim Page Citations' },
  detect: { title: '2. Image Detection', subtitle: 'High-Resolution Visual PPE Inspection & Neural Network Validation' },
  cctv: { title: '4. Video Detection', subtitle: 'Multi-Stream CCTV Surveillance Matrix & Real-Time Video AI Inference' },
  history: { title: '5. Reports & Incident History', subtitle: 'Historical PPE Compliance Logs, Audit Summaries, PDF & CSV Exports' },
  docupload: { title: '6. Documents & Knowledge Base', subtitle: 'Enterprise Ingestion, Whitelist Validation, SHA-256 & OCR Extraction' },
};

export default function App() {
  const [activeTab, setActiveTab] = useState('main_dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [recentCount, setRecentCount] = useState(0);
  const [backendOnline, setBackendOnline] = useState(true);
  const [isProbing, setIsProbing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  /* ── Auth state (persisted to sessionStorage) ── */
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('safeguard_user') || 'null'); }
    catch { return null; }
  });

  const handleLogin = (user) => {
    sessionStorage.setItem('safeguard_user', JSON.stringify(user));
    setCurrentUser(user);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('safeguard_user');
    setCurrentUser(null);
  };

  const [ppeStatus, setPpeStatus] = useState({
    helmet: true,
    vest: true,
    mask: false,
    gloves: false,
    boots: true,
  });

  useEffect(() => {
    const handlePpeUpdate = (e) => {
      if (e?.detail) {
        setPpeStatus(prev => ({ ...prev, ...e.detail }));
      }
    };
    window.addEventListener('safeguard_ppe_update', handlePpeUpdate);
    return () => window.removeEventListener('safeguard_ppe_update', handlePpeUpdate);
  }, []);

  const runProbe = async () => {
    setIsProbing(true);
    try {
      const res = await checkHealth();
      setBackendOnline((prev) => {
        if (!prev && res.ok) {
          // Reconnected! Bump refreshKey to reload all data views
          setRefreshKey((k) => k + 1);
        }
        return res.ok;
      });
    } catch {
      setBackendOnline(false);
    } finally {
      setIsProbing(false);
    }
  };

  useEffect(() => {
    runProbe();
    // Fast polling (3s) when offline, steady polling (8s) when online
    const intervalTime = backendOnline ? 8000 : 3000;
    const iv = setInterval(runProbe, intervalTime);
    return () => clearInterval(iv);
  }, [backendOnline]);

  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState(null);

  const loadDocuments = async () => {
    try {
      const res = await m2api.getDocuments();
      if (res && res.documents) {
        setDocuments(res.documents);
        const syl = res.documents.find(d => d.name.toLowerCase().includes('syllabus'));
        if (syl) {
          setSelectedDocId(prev => prev || syl.id);
        }
      }
    } catch {
      // Milestone 2 node server may be offline
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadDocuments();
    }
  }, [currentUser]);

  const handleResultReady = () => {
    setRecentCount(c => c + 1);
  };

  /* Show Login page when not authenticated */
  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  const { title, subtitle } = PAGE_TITLES[activeTab] || PAGE_TITLES.main_dashboard;

  return (
    <div className="app-layout">
      {/* Mobile Backdrop Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(3px)',
            zIndex: 999,
          }}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-wrapper">
            <div className="logo-badge">
              <img src="/logo.png" alt="SafeGuard AI Logo" className="logo-img" />
            </div>
            <div className="logo-info">
              <div className="logo-text">SafeGuard AI</div>
              <div className="logo-tagline logo-tagline-highlight">
                <span className="tagline-pulse" aria-hidden="true"></span>
                <span className="tagline-ppe">PPE</span>
                <span className="tagline-text">Safety Monitor</span>
              </div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Main Menu</div>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id || (item.id === 'image_detect' && activeTab === 'detect') || (item.id === 'video_detect' && activeTab === 'cctv') || (item.id === 'documents' && activeTab === 'docupload') || (item.id === 'reports' && activeTab === 'history') ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}

          <div className="nav-section-label" style={{ marginTop: 12 }}>Intelligence Tools</div>
          {SECONDARY_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          {/* 5-Point PPE Compliance Status in Sidebar */}
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            padding: '10px 12px',
            marginBottom: 14,
          }}>
            <div style={{
              fontSize: 9,
              fontWeight: 800,
              color: '#64748b',
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              marginBottom: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <span>Live PPE Status</span>
              <span style={{
                fontSize: 8,
                color: '#059669',
                background: '#ecfdf5',
                padding: '1px 5px',
                borderRadius: 4,
                fontWeight: 700,
              }}>
                OSHA
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: '#334155', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
                  <span>⛑️</span>
                  <span>Hard Hat:</span>
                </span>
                <span style={{
                  color: ppeStatus.helmet ? '#059669' : '#ef4444',
                  fontWeight: 800,
                  fontSize: 12,
                }}>
                  {ppeStatus.helmet ? '✓' : '✗'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: '#334155', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
                  <span>🦺</span>
                  <span>Safety Vest:</span>
                </span>
                <span style={{
                  color: ppeStatus.vest ? '#059669' : '#ef4444',
                  fontWeight: 800,
                  fontSize: 12,
                }}>
                  {ppeStatus.vest ? '✓' : '✗'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: '#334155', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
                  <span>😷</span>
                  <span>Face Mask:</span>
                </span>
                <span style={{
                  color: ppeStatus.mask ? '#059669' : '#ef4444',
                  fontWeight: 800,
                  fontSize: 12,
                }}>
                  {ppeStatus.mask ? '✓' : '✗'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: '#334155', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
                  <span>🧤</span>
                  <span>Gloves:</span>
                </span>
                <span style={{
                  color: ppeStatus.gloves ? '#059669' : '#ef4444',
                  fontWeight: 800,
                  fontSize: 12,
                }}>
                  {ppeStatus.gloves ? '✓' : '✗'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: '#334155', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
                  <span>🥾</span>
                  <span>Safety Boots:</span>
                </span>
                <span style={{
                  color: ppeStatus.boots ? '#059669' : '#ef4444',
                  fontWeight: 800,
                  fontSize: 12,
                }}>
                  {ppeStatus.boots ? '✓' : '✗'}
                </span>
              </div>
            </div>
          </div>

          {/* Security & Backups Modal Trigger */}
          <button
            onClick={() => setIsSecurityModalOpen(true)}
            style={{
              width: '100%',
              background: 'rgba(0, 212, 170, 0.08)',
              border: '1px solid rgba(0, 212, 170, 0.25)',
              borderRadius: 8,
              padding: '8px 12px',
              color: '#00d4aa',
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
              marginBottom: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              transition: 'all 0.2s'
            }}
          >
            <span>🛡️</span>
            <span>Security & Backups</span>
          </button>

          <div
            className="status-indicator"
            style={{ cursor: 'pointer' }}
            onClick={runProbe}
            title="Click to probe or wake backend connection status"
          >
            <div
              className="status-dot"
              style={{
                background: backendOnline ? '#00d4aa' : '#f59e0b',
                boxShadow: backendOnline ? '0 0 8px #00d4aa' : '0 0 8px #f59e0b',
                animation: isProbing || !backendOnline ? 'pulse 1s infinite' : 'none',
              }}
            />
            <span>{isProbing ? 'Connecting...' : backendOnline ? 'Backend Online' : 'Connecting Backend...'}</span>
          </div>
          <div style={{ fontSize: 10, color: backendOnline ? '#64748b' : '#f59e0b', marginTop: 6 }}>
            {backendOnline ? 'Connected to 127.0.0.1:8000' : isProbing ? 'Starting FastAPI backend...' : 'Auto-starting... Click to wake'}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Offline notice banner if backend is disconnected */}
        {!backendOnline && (
          <div style={{
            background: '#fffbeb',
            borderBottom: '1px solid #fde68a',
            padding: '10px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
            color: '#92400e',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 16 }}>⚡</span>
              <div>
                <strong style={{ color: '#78350f' }}>Construction Workers AI Backend initializing...</strong>
                <span style={{ color: '#b45309', marginLeft: 6 }}>
                  FastAPI service is auto-starting on 127.0.0.1:8000. Reconnecting automatically...
                </span>
              </div>
            </div>
            <button
              onClick={runProbe}
              disabled={isProbing}
              style={{
                background: '#f59e0b',
                color: '#ffffff',
                border: 'none',
                borderRadius: 6,
                padding: '5px 14px',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
              }}
            >
              {isProbing ? 'Starting...' : '⚡ Wake Backend'}
            </button>
          </div>
        )}

        {/* Top Bar Header with Project Name */}
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Mobile Hamburger Drawer Button */}
            <button
              onClick={() => setSidebarOpen(prev => !prev)}
              aria-label="Toggle navigation menu"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 36,
                height: 36,
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                cursor: 'pointer',
                color: '#334155',
              }}
              className="lg:hidden"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: '#059669',
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  padding: '2px 8px',
                  borderRadius: 6,
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase'
                }}>
                  SafeGuard AI
                </span>
                <div className="topbar-title">{title}</div>
              </div>
              <div className="topbar-subtitle">{subtitle}</div>
            </div>
          </div>

          <div
            className="topbar-actions"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              flexShrink: 0,
              whiteSpace: 'nowrap'
            }}
          >
            {recentCount > 0 && (
              <div style={{
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: 8,
                padding: '6px 12px',
                fontSize: 12,
                color: '#059669',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5
              }}>
                <span>✅</span>
                <span>{recentCount} event{recentCount > 1 ? 's' : ''} audited</span>
              </div>
            )}

            <button
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 14px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                color: '#334155',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#059669';
                e.currentTarget.style.color = '#059669';
                e.currentTarget.style.background = '#f0fdf4';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#cbd5e1';
                e.currentTarget.style.color = '#334155';
                e.currentTarget.style.background = '#ffffff';
              }}
              onClick={() => setActiveTab('video_detect')}
            >
              <span>📹</span>
              <span>Video Streams</span>
            </button>

            <button
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 14px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                background: 'linear-gradient(135deg, #059669 0%, #0284c7 100%)',
                border: 'none',
                color: '#ffffff',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
                boxShadow: '0 2px 6px rgba(5, 150, 105, 0.25)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.92';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1';
                e.currentTarget.style.transform = 'none';
              }}
              onClick={() => setActiveTab('image_detect')}
            >
              <span>📷</span>
              <span>+ Image Scan</span>
            </button>

            {/* Topbar User Profile & Logout */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginLeft: 4,
              paddingLeft: 14,
              borderLeft: '1px solid #e2e8f0'
            }}>
              {/* User Pill */}
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 9,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                padding: '4px 12px 4px 5px',
                borderRadius: 24,
                boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
              }}>
                <div style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #059669 0%, #0284c7 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                  fontWeight: 800,
                  color: '#ffffff',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
                  flexShrink: 0
                }}>
                  {currentUser?.username ? currentUser.username[0].toUpperCase() : 'A'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>
                    {currentUser?.username || 'admin'}
                  </span>
                  <span style={{ fontSize: 10, color: '#059669', fontWeight: 600, textTransform: 'capitalize' }}>
                    {currentUser?.role === 'admin' ? 'Administrator' : (currentUser?.role || 'Safety Officer')}
                  </span>
                </div>
              </div>

              {/* Log Out Button */}
              <button
                onClick={handleLogout}
                title="Sign out of account"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#dc2626',
                  borderRadius: 8,
                  padding: '7px 14px',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  transition: 'all 0.2s',
                  boxShadow: '0 1px 2px rgba(220, 38, 38, 0.05)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#fee2e2';
                  e.currentTarget.style.borderColor = '#f87171';
                  e.currentTarget.style.color = '#b91c1c';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#fef2f2';
                  e.currentTarget.style.borderColor = '#fecaca';
                  e.currentTarget.style.color = '#dc2626';
                }}
              >
                <span style={{ fontSize: 13 }}>🚪</span>
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {/* Main Dashboard (Welcome Slider, Core Navigation Cards, Live Telemetry) */}
          {activeTab === 'main_dashboard' && (
            <MainDashboard
              currentUser={currentUser}
              onNavigate={(tab) => {
                setActiveTab(tab);
                setSidebarOpen(false);
              }}
            />
          )}

          {/* 1. Dashboard (Detailed KPI Matrix & Telemetry Charts) */}
          {activeTab === 'dashboard' && (
            <Dashboard
              key={`dashboard-${refreshKey}`}
              currentUser={currentUser}
              onNavigate={(tab) => {
                setActiveTab(tab);
                setSidebarOpen(false);
              }}
            />
          )}

          {/* Image Detection */}
          {(activeTab === 'image_detect' || activeTab === 'detect') && (
            <Detect
              activeTab={activeTab}
              onResultReady={handleResultReady}
              onNavigateToDashboard={() => setActiveTab('dashboard')}
              onNavigateToAssistant={(docId) => {
                if (docId) setSelectedDocId(docId);
                setActiveTab('assistant');
              }}
            />
          )}

          {/* Video Detection & Live CCTV */}
          {(activeTab === 'video_detect' || activeTab === 'cctv') && (
            <LiveCCTV
              key={`cctv-${refreshKey}`}
              onAuditSnapshot={() => setRecentCount(c => c + 1)}
            />
          )}

          {/* Documents & Knowledge Base */}
          {(activeTab === 'documents' || activeTab === 'docupload') && (
            <DocUpload
              documents={documents}
              onUploadSuccess={loadDocuments}
              onDeleteDocument={async (id) => {
                if (window.confirm('Delete this document and its vector chunks?')) {
                  try {
                    await m2api.deleteDocument(id);
                    await loadDocuments();
                  } catch (e) {
                    alert('Delete failed: ' + e.message);
                  }
                }
              }}
              onSelectForQA={(docId) => {
                setSelectedDocId(docId);
                setActiveTab('assistant');
              }}
              onViewChunks={(id) => {
                setSelectedDocId(id);
                setActiveTab('assistant');
              }}
            />
          )}

          {/* Reports & History */}
          {(activeTab === 'reports' || activeTab === 'history') && (
            <History key={`history-${refreshKey}`} />
          )}

          {/* Violation Surveillance */}
          {activeTab === 'events' && (
            <ViolationDashboard
              key={`events-${refreshKey}`}
              onNavigateToCCTV={() => setActiveTab('video_detect')}
              onNavigateToAssistant={(docId) => {
                if (docId) setSelectedDocId(docId);
                setActiveTab('assistant');
              }}
            />
          )}

          {/* AI Document Intelligence Assistant */}
          {activeTab === 'assistant' && (
            <AiAssistant
              documents={documents}
              selectedDocId={selectedDocId}
              onSelectDocId={setSelectedDocId}
              onViewChunkDetails={() => { }}
            />
          )}
        </div>
      </main>

      {/* Milestone 2 Security & Account Backup Modal */}
      {isSecurityModalOpen && (
        <SecurityBackup
          isOpen={isSecurityModalOpen}
          onClose={() => setIsSecurityModalOpen(false)}
        />
      )}
    </div>
  );
}

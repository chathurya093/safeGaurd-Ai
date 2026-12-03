import { useState, useEffect } from 'react';
import { listSessions, getSession, deleteSession, downloadPDF, downloadCSV } from '../api';

export default function History() {
  const [sessions, setSessions] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 10;

  useEffect(() => {
    loadSessions();
  }, [page]);

  const loadSessions = async () => {
    setLoading(true);
    try {
      const data = await listSessions(page * PAGE_SIZE, PAGE_SIZE);
      setSessions(data.sessions);
      setTotal(data.total);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = async (session) => {
    if (selected?.session_id === session.session_id) {
      setSelected(null);
      return;
    }
    setDetailLoading(true);
    try {
      const full = await getSession(session.session_id);
      setSelected(full);
    } catch (e) {
      console.error(e);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDelete = async (e, sessionId) => {
    e.stopPropagation();
    if (!confirm('Delete this session and all its data?')) return;
    setDeleting(sessionId);
    try {
      await deleteSession(sessionId);
      if (selected?.session_id === sessionId) setSelected(null);
      loadSessions();
    } catch (e) {
      console.error(e);
    } finally {
      setDeleting(null);
    }
  };

  const statusColor = (s) => ({
    completed: '#00d4aa',
    processing: '#f5a623',
    pending: '#4facfe',
    failed: '#e94560',
  }[s] || '#94a3b8');

  const statusIcon = (s) => ({
    completed: '✅',
    processing: '⏳',
    pending: '🕐',
    failed: '❌',
  }[s] || '?');

  return (
    <div className="page-container">
      <div className="section-header mb-20">
        <div className="section-title">
          <span className="icon">📋</span> Detection History
        </div>
        <div className="flex gap-8">
          <button className="btn btn-outline btn-sm" onClick={loadSessions}>🔄 Refresh</button>
          <span style={{ fontSize: 12, color: '#94a3b8', alignSelf: 'center' }}>
            {total} total sessions
          </span>
        </div>
      </div>

      {loading ? (
        <div className="flex-center" style={{ minHeight: 300 }}>
          <div className="loading-spinner" style={{ width: 36, height: 36 }} />
        </div>
      ) : sessions.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📂</div>
            <div className="empty-state-title">No sessions yet</div>
            <div className="empty-state-text">No recorded inspection sessions found</div>
          </div>
        </div>
      ) : (
        <div className={selected ? 'grid-2' : ''} style={{ alignItems: 'start' }}>
          {/* Sessions List */}
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sessions.map((s) => (
                <div
                  key={s.session_id}
                  className={`session-card animate-in ${selected?.session_id === s.session_id ? 'active' : ''}`}
                  onClick={() => handleSelect(s)}
                  style={selected?.session_id === s.session_id ? {
                    borderColor: 'rgba(0,212,170,0.4)',
                    background: 'rgba(0,212,170,0.05)'
                  } : {}}
                >
                  {/* Type icon */}
                  <div className={`session-type-icon ${s.file_type}-type`}>
                    {s.file_type === 'image' ? '🖼️' : '🎥'}
                  </div>

                  {/* Info */}
                  <div style={{ minWidth: 0 }}>
                    <div style={{
                      fontWeight: 600, fontSize: 13,
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                      marginBottom: 4
                    }}>
                      {s.file_name}
                    </div>
                    <div style={{ fontSize: 11, color: '#4a5568' }}>
                      {s.session_id.slice(0, 8)}... •{' '}
                      {s.created_at ? new Date(s.created_at).toLocaleString() : '—'}
                    </div>
                    {s.summary && (
                      <div style={{ fontSize: 11, marginTop: 4 }}>
                        <span style={{ color: '#e94560', marginRight: 8 }}>
                          ⚠️ {s.summary.total_violations} violations
                        </span>
                        <span style={{ color: '#00d4aa' }}>
                          ✅ {s.summary.compliance_rate?.toFixed(1)}% compliant
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Status */}
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 18, marginBottom: 4 }}>{statusIcon(s.status)}</div>
                    <span style={{
                      fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
                      color: statusColor(s.status),
                      background: `${statusColor(s.status)}18`,
                      padding: '2px 8px', borderRadius: 99,
                      border: `1px solid ${statusColor(s.status)}40`
                    }}>
                      {s.status}
                    </span>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {s.status === 'completed' && (
                      <>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={(e) => { e.stopPropagation(); downloadPDF(s.session_id); }}
                        >
                          📄 PDF
                        </button>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={(e) => { e.stopPropagation(); downloadCSV(s.session_id); }}
                        >
                          📊 CSV
                        </button>
                      </>
                    )}
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={(e) => handleDelete(e, s.session_id)}
                      disabled={deleting === s.session_id}
                      style={{ borderColor: 'rgba(233,69,96,0.3)', color: '#e94560' }}
                    >
                      {deleting === s.session_id ? '...' : '🗑️'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {total > PAGE_SIZE && (
              <div className="flex-center gap-8 mt-20">
                <button className="btn btn-outline btn-sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>
                  Page {page + 1} of {Math.ceil(total / PAGE_SIZE)}
                </span>
                <button className="btn btn-outline btn-sm"
                  disabled={(page + 1) * PAGE_SIZE >= total}
                  onClick={() => setPage(p => p + 1)}
                >
                  Next →
                </button>
              </div>
            )}
          </div>

          {/* Detail Panel */}
          {selected && (
            <div>
              {detailLoading ? (
                <div className="card flex-center" style={{ minHeight: 300 }}>
                  <div className="loading-spinner" style={{ width: 36, height: 36 }} />
                </div>
              ) : (
                <SessionDetail session={selected} onClose={() => setSelected(null)} />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SessionDetail({ session, onClose }) {
  const violations = session.violations || [];
  const summary = session.summary;

  return (
    <div className="card animate-in">
      <div className="flex-between mb-20">
        <div className="section-title">
          <span>🔍</span> Session Details
        </div>
        <button className="btn btn-outline btn-sm" onClick={onClose}>✕ Close</button>
      </div>

      {/* Session Info */}
      <div style={{
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: 10, padding: '14px 16px', marginBottom: 16,
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12
      }}>
        <div><span style={{ color: '#64748b' }}>File:</span> <span style={{ fontWeight: 600, color: '#0f172a' }}>{session.file_name}</span></div>
        <div><span style={{ color: '#64748b' }}>Type:</span> <span style={{ fontWeight: 600, color: '#0f172a' }}>{session.file_type?.toUpperCase()}</span></div>
        <div><span style={{ color: '#64748b' }}>ID:</span> <span style={{ fontFamily: 'monospace', color: '#64748b' }}>{session.session_id.slice(0, 16)}...</span></div>
        <div><span style={{ color: '#64748b' }}>Date:</span> <span style={{ color: '#0f172a' }}>{session.created_at ? new Date(session.created_at).toLocaleDateString() : '—'}</span></div>
        {session.total_frames > 1 && (
          <>
            <div><span style={{ color: '#64748b' }}>Frames:</span> <span style={{ color: '#0f172a' }}>{session.total_frames}</span></div>
            <div><span style={{ color: '#64748b' }}>Processed:</span> <span style={{ color: '#0f172a' }}>{session.processed_frames}</span></div>
          </>
        )}
      </div>

      {/* Summary */}
      {summary && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 14 }}>
            <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 10, padding: 12, textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#059669' }}>{summary.total_workers_detected}</div>
              <div style={{ fontSize: 10, color: '#065f46', fontWeight: 600 }}>Workers</div>
            </div>
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: 12, textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#dc2626' }}>{summary.total_violations}</div>
              <div style={{ fontSize: 10, color: '#991b1b', fontWeight: 600 }}>Violations</div>
            </div>
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: 12, textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#d97706' }}>{summary.compliance_rate?.toFixed(0)}%</div>
              <div style={{ fontSize: 10, color: '#92400e', fontWeight: 600 }}>Compliance</div>
            </div>
          </div>

          {/* 5-Point PPE Indicators */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6, marginBottom: 16,
            background: '#f8fafc', padding: '10px 8px', borderRadius: 8,
            border: '1px solid #e2e8f0'
          }}>
            {[
              { icon: '⛑️', label: 'Helmet', count: summary.no_helmet_count },
              { icon: '🦺', label: 'Vest', count: summary.no_vest_count },
              { icon: '😷', label: 'Mask', count: summary.no_mask_count },
              { icon: '🧤', label: 'Gloves', count: summary.no_gloves_count },
              { icon: '🥾', label: 'Boots', count: summary.no_boots_count },
            ].map(p => (
              <div key={p.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 16 }}>{p.icon}</div>
                <div style={{ fontSize: 9, color: '#64748b', margin: '2px 0', fontWeight: 600 }}>{p.label}</div>
                <span style={{
                  fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 8,
                  background: (p.count > 0) ? '#fee2e2' : '#dcfce7',
                  color: (p.count > 0) ? '#dc2626' : '#16a34a',
                  border: (p.count > 0) ? '1px solid #fca5a5' : '1px solid #86efac'
                }}>
                  {p.count > 0 ? `-${p.count}` : 'OK'}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Violations */}
      <div className="section-title mb-16" style={{ marginBottom: 12, fontSize: 14 }}>
        <span>⚠️</span> Violation Events ({violations.length})
      </div>
      {violations.length > 0 ? (
        <div style={{ maxHeight: 280, overflowY: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Severity</th>
                <th>Confidence</th>
                <th>Frame</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {violations.map((v, i) => {
                const icon = v.violation_type === 'NO-Hardhat' ? '⛑️' :
                             v.violation_type === 'NO-Safety Vest' ? '🦺' :
                             v.violation_type === 'NO-Mask' ? '😷' :
                             v.violation_type === 'NO-Gloves' ? '🧤' :
                             v.violation_type === 'NO-Boots' ? '🥾' : '⚠️';
                return (
                  <tr key={i}>
                    <td style={{ fontWeight: 600, fontSize: 12 }}>
                      <span style={{ marginRight: 6 }}>{icon}</span>
                      {v.violation_type}
                    </td>
                    <td>
                      <span className={`badge badge-${v.severity}`}>{v.severity?.toUpperCase()}</span>
                    </td>
                    <td style={{ color: '#00d4aa', fontWeight: 700 }}>
                      {((v.confidence || 0) * 100).toFixed(0)}%
                    </td>
                    <td className="table-id">{v.frame_number}</td>
                    <td className="table-id">{v.timestamp_seconds?.toFixed(1)}s</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '20px 0', color: '#4a5568', fontSize: 13 }}>
          ✅ No violations recorded for this session
        </div>
      )}

      {/* Download */}
      <div className="divider" />
      <div className="flex gap-8">
        <button className="btn btn-danger btn-sm" onClick={() => downloadPDF(session.session_id)}>
          📄 Download PDF
        </button>
        <button className="btn btn-outline btn-sm" onClick={() => downloadCSV(session.session_id)}>
          📊 Download CSV
        </button>
      </div>
    </div>
  );
}

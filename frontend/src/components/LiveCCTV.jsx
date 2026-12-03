import { useState, useEffect, useRef } from 'react';
import { uploadFile, BACKEND_URL } from '../api';

const CAMERAS = [
  {
    id: 1,
    code: 'CAM-01',
    name: 'Main Truss Assembly',
    zone: 'Zone A — Structural Steel & High-Rise Crane',
    fps: 30,
    bitrate: '4.2 Mbps',
    resolution: '1920x1080',
    workers: [
      { id: 'W-01', x: 120, y: 130, vx: 0.6, vy: 0, ppe: 'safe', label: 'Worker #1 (Safe)', helmet: true, vest: true, mask: true, gloves: true, boots: true },
      { id: 'W-02', x: 260, y: 120, vx: -0.4, vy: 0, ppe: 'violation', label: 'Worker #2 (NO-Hardhat)', helmet: false, vest: true, mask: false, gloves: true, boots: true },
    ],
  },
  {
    id: 2,
    code: 'CAM-02',
    name: 'Ground Fabrication Floor',
    zone: 'Zone B — Welding, Cutting & Grinding',
    fps: 30,
    bitrate: '3.8 Mbps',
    resolution: '1920x1080',
    workers: [
      { id: 'W-03', x: 170, y: 140, vx: 0.3, vy: 0, ppe: 'safe', label: 'Welder #1 (Compliant)', helmet: true, vest: true, mask: true, gloves: true, boots: true },
      { id: 'W-04', x: 310, y: 150, vx: -0.5, vy: 0, ppe: 'violation', label: 'Worker #4 (NO-Vest)', helmet: true, vest: false, mask: true, gloves: false, boots: true },
    ],
  },
  {
    id: 3,
    code: 'CAM-03',
    name: 'Warehouse & Loading Bay',
    zone: 'Zone C — Forklift Transit & Pallet Racks',
    fps: 30,
    bitrate: '4.5 Mbps',
    resolution: '1920x1080',
    workers: [
      { id: 'W-05', x: 150, y: 135, vx: 0.4, vy: 0, ppe: 'violation', label: 'Operator (NO-Boots)', helmet: true, vest: true, mask: false, gloves: true, boots: false },
      { id: 'W-06', x: 340, y: 140, vx: -0.3, vy: 0, ppe: 'safe', label: 'Loader #2 (Compliant)', helmet: true, vest: true, mask: true, gloves: true, boots: true },
    ],
  },
  {
    id: 4,
    code: 'CAM-04',
    name: 'Perimeter Access Checkpoint',
    zone: 'Zone D — Turnstile Security & Site Entrance',
    fps: 30,
    bitrate: '4.0 Mbps',
    resolution: '1920x1080',
    workers: [
      { id: 'W-07', x: 110, y: 135, vx: 0.5, vy: 0, ppe: 'safe', label: 'Technician (Safe)', helmet: true, vest: true, mask: true, gloves: true, boots: true },
      { id: 'W-08', x: 290, y: 145, vx: -0.4, vy: 0, ppe: 'violation', label: 'Visitor #1 (NO-PPE)', helmet: false, vest: false, mask: false, gloves: false, boots: true },
    ],
  },
];

export default function LiveCCTV({ onAuditSnapshot }) {
  const [activeCamId, setActiveCamId] = useState(null); // null = 2x2 grid, or 1,2,3,4
  const [streamSource, setStreamSource] = useState('canvas'); // 'canvas' | 'mjpeg'
  const [aiOverlay, setAiOverlay] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [snapshotAuditing, setSnapshotAuditing] = useState(false);
  const [snapshotResult, setSnapshotResult] = useState(null);

  // Cam 4 Physical WebCam switch state
  const [cam4Mode, setCam4Mode] = useState('simulation'); // 'simulation' | 'webcam'
  const [webcamActive, setWebcamActive] = useState(false);
  const [webcamError, setWebcamError] = useState(null);

  const videoRef = useRef(null);
  const canvasRefs = useRef({});

  // Clock ticker for real-time surveillance OSD
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const ms = Math.floor(now.getMilliseconds() / 100);
      setCurrentTime(now.toTimeString().split(' ')[0] + '.' + ms);
    }, 100);
    return () => clearInterval(timer);
  }, []);

  // WebCam Handler for Cam 4
  const toggleWebcam = async () => {
    if (cam4Mode === 'webcam' && webcamActive) {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(t => t.stop());
        videoRef.current.srcObject = null;
      }
      setWebcamActive(false);
      setCam4Mode('simulation');
      setWebcamError(null);
    } else {
      setWebcamError(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 } }
        });
        setCam4Mode('webcam');
        setWebcamActive(true);
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
        }, 100);
      } catch (err) {
        console.warn('WebCam error:', err);
        setWebcamError('Camera access unavailable or permission denied. Falling back to simulated site feed.');
        setCam4Mode('simulation');
        setWebcamActive(false);
      }
    }
  };

  // Canvas 30 FPS Surveillance Render Loop
  useEffect(() => {
    let animationFrameId;
    let tick = 0;

    const renderLoop = () => {
      tick++;

      CAMERAS.forEach((cam) => {
        // If Cam 4 is currently streaming physical webcam, skip canvas background
        if (cam.id === 4 && cam4Mode === 'webcam' && webcamActive) return;

        const canvas = canvasRefs.current[cam.id];
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const w = canvas.width;
        const h = canvas.height;

        // Clear dark base
        ctx.fillStyle = '#080d1a';
        ctx.fillRect(0, 0, w, h);

        // Security grid pattern
        ctx.strokeStyle = '#121d30';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y < h; y += 32) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }

        // Camera specific site environments
        if (cam.id === 1) {
          // Structural steel truss & high crane boom
          ctx.strokeStyle = '#253549';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(20, h - 20); ctx.lineTo(160, 40); ctx.lineTo(300, 40); ctx.lineTo(w - 20, h - 20);
          ctx.moveTo(160, 40); ctx.lineTo(160, h - 20);
          ctx.moveTo(300, 40); ctx.lineTo(300, h - 20);
          ctx.moveTo(80, 100); ctx.lineTo(240, 100);
          ctx.stroke();

          // High crane arm
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(w - 70, 30); ctx.lineTo(w - 20, 110);
          ctx.stroke();
        } else if (cam.id === 2) {
          // Fabrication floor & cutting stations
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(40, h - 70, 130, 50);
          ctx.fillRect(w - 180, h - 80, 140, 60);

          // Welder sparks
          if (tick % 6 < 3) {
            ctx.fillStyle = '#f59e0b';
            for (let i = 0; i < 4; i++) {
              ctx.beginPath();
              ctx.arc(105 + (Math.random() - 0.5) * 20, h - 72 + (Math.random() - 0.5) * 15, 2 + Math.random() * 3, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (cam.id === 3) {
          // Warehouse shelves & moving forklift
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(20, 36, 60, h - 56);
          ctx.fillRect(w - 90, 36, 70, h - 56);

          // Moving forklift
          const flx = ((tick * 1.1) % (w - 140)) + 60;
          ctx.fillStyle = '#334155';
          ctx.fillRect(flx, h - 60, 56, 32);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(flx + 12, h - 76, 14, 16);
          // Amber flashing beacon
          if (tick % 16 < 8) {
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(flx + 19, h - 80, 5, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (cam.id === 4) {
          // Perimeter Turnstile Gate & Security Booth
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(20, h - 100, 60, 80); // Security booth
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(35, h - 80, 30, 20); // Booth window

          // Turnstile barrier bars
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(100, h - 20); ctx.lineTo(100, h - 70); ctx.lineTo(260, h - 70); ctx.lineTo(260, h - 20);
          ctx.stroke();

          // Biometric / Badge scanner LED
          const isAllowed = tick % 60 < 40;
          ctx.fillStyle = isAllowed ? '#10b981' : '#ef4444';
          ctx.beginPath();
          ctx.arc(180, h - 75, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 8px monospace';
          ctx.fillText(isAllowed ? 'PASS' : 'SCAN', 170, h - 86);
        }

        // Draw animated workers with PPE
        cam.workers.forEach((worker) => {
          // Move worker back & forth
          worker.x += worker.vx;
          if (worker.x < 40 || worker.x > w - 80) worker.vx *= -1;

          const wx = worker.x;
          const wy = worker.y;

          // Figure body
          ctx.fillStyle = '#475569';
          ctx.beginPath();
          ctx.arc(wx + 15, wy + 15, 12, 0, Math.PI * 2); // Head
          ctx.fill();
          ctx.fillRect(wx + 5, wy + 27, 20, 38); // Torso
          ctx.fillRect(wx + 7, wy + 65, 6, 26); // Left Leg
          ctx.fillRect(wx + 17, wy + 65, 6, 26); // Right Leg

          // Boots
          ctx.fillStyle = worker.boots ? '#d97706' : '#1e293b';
          ctx.fillRect(wx + 5, wy + 88, 9, 6);
          ctx.fillRect(wx + 16, wy + 88, 9, 6);

          // Hardhat
          if (worker.helmet) {
            ctx.fillStyle = '#eab308'; // Yellow hardhat
            ctx.beginPath();
            ctx.arc(wx + 15, wy + 11, 13, Math.PI, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(wx + 1, wy + 10, 28, 3);
          }

          // Safety Vest
          if (worker.vest) {
            ctx.fillStyle = '#22c55e'; // Green high-vis vest
            ctx.fillRect(wx + 5, wy + 28, 20, 24);
            ctx.fillStyle = '#e2e8f0'; // Reflective tape
            ctx.fillRect(wx + 7, wy + 38, 16, 4);
          }

          // Gloves
          if (worker.gloves) {
            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(wx + 1, wy + 48, 5, 8);
            ctx.fillRect(wx + 24, wy + 48, 5, 8);
          }

          // AI Bounding Box & Label
          if (aiOverlay) {
            const isViol = worker.ppe === 'violation';
            const boxColor = isViol ? '#ef4444' : '#10b981';

            ctx.strokeStyle = boxColor;
            ctx.lineWidth = 2;
            ctx.strokeRect(wx - 4, wy - 4, 38, 100);

            // Tech corner brackets
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(wx - 4, wy + 10); ctx.lineTo(wx - 4, wy - 4); ctx.lineTo(wx + 10, wy - 4);
            ctx.moveTo(wx + 34, wy + 10); ctx.lineTo(wx + 34, wy - 4); ctx.lineTo(wx + 20, wy - 4);
            ctx.stroke();

            // AI Tag badge
            ctx.fillStyle = boxColor;
            const tagLabel = isViol ? '! ' + worker.label.split('(')[1]?.replace(')', '') : 'PPE OK 95%';
            ctx.fillRect(wx - 4, wy - 20, 92, 16);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px monospace';
            ctx.fillText(tagLabel, wx, wy - 8);
          }
        });

        // Top OSD Header
        ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
        ctx.fillRect(0, 0, w, 28);

        // Blinking red recording circle
        ctx.fillStyle = '#ef4444';
        if (tick % 30 < 15) {
          ctx.beginPath();
          ctx.arc(14, 14, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(`REC ● ${cam.code} | ${cam.name.toUpperCase()}`, 26, 18);

        ctx.fillStyle = '#38bdf8';
        ctx.font = '10px monospace';
        ctx.fillText(`${cam.fps} FPS | ${cam.bitrate} | AI: YOLOv8`, w - 180, 18);

        // Bottom OSD Telemetry
        ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
        ctx.fillRect(0, h - 22, w, 22);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(`${currentTime} | LOC: ${cam.zone}`, 10, h - 7);

        const hasViolation = cam.workers.some(w => w.ppe === 'violation');
        ctx.fillStyle = hasViolation ? '#ef4444' : '#10b981';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(hasViolation ? '⚠️ 1 VIOLATION' : '✅ 100% COMPLIANT', w - 120, h - 7);
      });

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    renderLoop();
    return () => cancelAnimationFrame(animationFrameId);
  }, [aiOverlay, currentTime, cam4Mode, webcamActive]);

  // Capture Live Snapshot for Instant AI Audit
  const handleCaptureSnapshot = async (camId) => {
    setSnapshotAuditing(true);
    setSnapshotResult(null);

    try {
      let dataUrl;
      if (camId === 4 && cam4Mode === 'webcam' && webcamActive && videoRef.current) {
        // Grab from real webcam video element
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 360;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(videoRef.current, 0, 0, 640, 360);
        dataUrl = canvas.toDataURL('image/jpeg');
      } else {
        // Grab from animated CCTV canvas
        const canvas = canvasRefs.current[camId || 1];
        if (!canvas) throw new Error('Camera feed canvas not initialized');
        dataUrl = canvas.toDataURL('image/jpeg');
      }

      // Convert data URL to Blob and send to FastAPI
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], `cctv_snapshot_cam${camId || 1}.jpg`, { type: 'image/jpeg' });

      const auditData = await uploadFile(file);
      setSnapshotResult(auditData);
      onAuditSnapshot && onAuditSnapshot(auditData);
    } catch (e) {
      alert(`Snapshot audit notice: ${e.message}`);
    } finally {
      setSnapshotAuditing(false);
    }
  };

  const activeCam = CAMERAS.find(c => c.id === activeCamId);

  return (
    <div className="page-container" style={{ maxWidth: 1440, margin: '0 auto', paddingBottom: 60 }}>
      {/* ── Control Header ────────────────────────────────────────────────── */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        borderRadius: 14,
        padding: '16px 24px',
        marginBottom: 20,
      }}>
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <span>🌐 Security Operations Center</span>
              <span>›</span>
              <span style={{ color: '#059669', fontWeight: 600 }}>Live CCTV Multi-Stream Matrix</span>
              <span style={{ background: '#ef4444', color: '#fff', fontSize: 10, fontWeight: 800, padding: '1px 6px', borderRadius: 4 }}>
                ALL 4 CHANNELS ACTIVE
              </span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>
              Construction Site Surveillance Matrix (4 Channels)
            </div>
          </div>

          {/* Quick Surveillance Actions & Modes */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {/* Stream Engine Toggle */}
            <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: 8, padding: 2, border: '1px solid #e2e8f0' }}>
              <button
                onClick={() => setStreamSource('canvas')}
                style={{
                  background: streamSource === 'canvas' ? '#059669' : 'transparent',
                  color: streamSource === 'canvas' ? '#ffffff' : '#64748b',
                  border: 'none',
                  borderRadius: 6,
                  padding: '5px 10px',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ⚡ Canvas (30 FPS)
              </button>
              <button
                onClick={() => setStreamSource('mjpeg')}
                style={{
                  background: streamSource === 'mjpeg' ? '#059669' : 'transparent',
                  color: streamSource === 'mjpeg' ? '#ffffff' : '#64748b',
                  border: 'none',
                  borderRadius: 6,
                  padding: '5px 10px',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                🌐 Backend Stream
              </button>
            </div>

            <button
              onClick={() => setAiOverlay(p => !p)}
              style={{
                background: aiOverlay ? '#ecfdf5' : '#f8fafc',
                border: `1px solid ${aiOverlay ? '#059669' : '#e2e8f0'}`,
                color: aiOverlay ? '#059669' : '#475569',
                borderRadius: 8,
                padding: '6px 14px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              🤖 AI Overlays: {aiOverlay ? 'ON' : 'OFF'}
            </button>

            <button
              onClick={() => setActiveCamId(null)}
              style={{
                background: activeCamId === null ? '#059669' : '#f8fafc',
                color: activeCamId === null ? '#ffffff' : '#475569',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                padding: '6px 14px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              🔲 Quad Matrix (2x2)
            </button>

            <button
              className="btn btn-primary btn-sm"
              onClick={() => handleCaptureSnapshot(activeCamId || 1)}
              disabled={snapshotAuditing}
            >
              {snapshotAuditing ? 'Auditing...' : '📸 Instant PPE Audit'}
            </button>
          </div>
        </div>

        {webcamError && (
          <div style={{ marginTop: 12, background: '#fef2f2', border: '1px solid #ef4444', color: '#b91c1c', padding: '8px 14px', borderRadius: 8, fontSize: 12 }}>
            ℹ️ {webcamError}
          </div>
        )}
      </div>

      {/* ── Main CCTV Screen (Single Focused or 2x2 Matrix) ───────────────── */}
      {activeCamId ? (
        /* Single Camera Focused View */
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', borderRadius: 14, padding: 18, marginBottom: 20 }}>
          <div className="flex-between mb-12">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => { setActiveCamId(null); setZoomLevel(1); setPanOffset({ x: 0, y: 0 }); }}
              >
                ← Return to 2x2 Quad View
              </button>
              <span style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>
                {activeCam?.code} — {activeCam?.name}
              </span>
              <span className="badge badge-success">30 FPS LIVE</span>
            </div>

            {/* PTZ Zoom Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {activeCamId === 4 && (
                <button
                  onClick={toggleWebcam}
                  style={{
                    background: cam4Mode === 'webcam' ? '#ef4444' : '#00d4aa',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    padding: '4px 10px',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {cam4Mode === 'webcam' ? '⏹ Stop WebCam' : '🎥 Use Laptop WebCam'}
                </button>
              )}

              <span style={{ fontSize: 12, color: '#94a3b8' }}>PTZ Zoom:</span>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setZoomLevel(Math.max(1, zoomLevel - 0.5))}
                disabled={zoomLevel <= 1}
              >
                -
              </button>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#00d4aa' }}>{zoomLevel}x</span>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setZoomLevel(Math.min(3, zoomLevel + 0.5))}
                disabled={zoomLevel >= 3}
              >
                +
              </button>
              {zoomLevel > 1 && (
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => { setZoomLevel(1); setPanOffset({ x: 0, y: 0 }); }}
                >
                  Reset
                </button>
              )}
              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleCaptureSnapshot(activeCamId)}
              >
                📸 Audit This Feed
              </button>
            </div>
          </div>

          {/* Focused Video / Canvas Container with Zoom */}
          <div style={{
            position: 'relative',
            width: '100%',
            height: 520,
            background: '#000',
            borderRadius: 10,
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {activeCamId === 4 && cam4Mode === 'webcam' && webcamActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                  transition: 'transform 0.2s ease',
                }}
              />
            ) : streamSource === 'mjpeg' ? (
              <img
                src={`${BACKEND_URL}/api/cctv/stream/${activeCamId}`}
                alt={activeCam?.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                  transition: 'transform 0.2s ease',
                }}
                onError={(e) => {
                  console.warn('Backend stream fallback to canvas');
                  setStreamSource('canvas');
                }}
              />
            ) : (
              <canvas
                ref={el => canvasRefs.current[activeCamId] = el}
                width={800}
                height={500}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                  transition: 'transform 0.2s ease',
                }}
              />
            )}
          </div>
        </div>
      ) : (
        /* 2x2 Quad Multi-Camera Matrix (ALL 4 CAMERAS RUNNING) */
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 16,
          marginBottom: 20,
        }}>
          {CAMERAS.map((cam) => (
            <div
              key={cam.id}
              onClick={() => setActiveCamId(cam.id)}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              }}
            >
              {/* Camera Header Bar */}
              <div style={{
                background: '#f8fafc',
                padding: '8px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid #e2e8f0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{cam.code} • {cam.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {cam.id === 4 && (
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleWebcam(); }}
                      style={{
                        background: cam4Mode === 'webcam' ? '#fef2f2' : '#ecfdf5',
                        border: `1px solid ${cam4Mode === 'webcam' ? '#ef4444' : '#059669'}`,
                        color: cam4Mode === 'webcam' ? '#ef4444' : '#059669',
                        borderRadius: 4,
                        padding: '2px 8px',
                        fontSize: 10,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                      title="Toggle physical device webcam"
                    >
                      {cam4Mode === 'webcam' ? '⏹ WebCam' : '🎥 WebCam'}
                    </button>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleCaptureSnapshot(cam.id); }}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      color: '#059669',
                      borderRadius: 4,
                      padding: '2px 8px',
                      fontSize: 10,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    📸 Audit
                  </button>
                  <span style={{ fontSize: 11, color: '#64748b' }}>🔍 Expand</span>
                </div>
              </div>

              {/* Feed Canvas or Stream */}
              <div style={{ position: 'relative', width: '100%', height: 260, background: '#000' }}>
                {cam.id === 4 && cam4Mode === 'webcam' && webcamActive ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : streamSource === 'mjpeg' ? (
                  <img
                    src={`${BACKEND_URL}/api/cctv/stream/${cam.id}`}
                    alt={cam.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={() => setStreamSource('canvas')}
                  />
                ) : (
                  <canvas
                    ref={el => canvasRefs.current[cam.id] = el}
                    width={480}
                    height={260}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Channel Switcher Ribbon ───────────────────────────────────────── */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        borderRadius: 12,
        padding: '12px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: '#64748b' }}>Channels:</span>
          {CAMERAS.map(c => (
            <button
              key={c.id}
              onClick={() => setActiveCamId(c.id)}
              style={{
                background: activeCamId === c.id ? '#059669' : '#f8fafc',
                color: activeCamId === c.id ? '#ffffff' : '#475569',
                border: '1px solid #e2e8f0',
                borderRadius: 6,
                padding: '4px 12px',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              📹 {c.code}
            </button>
          ))}
        </div>

        <div style={{ fontSize: 12, color: '#64748b' }}>
          Site Gateway: <span style={{ color: '#059669', fontWeight: 600 }}>127.0.0.1:8000</span> • Latency: <span style={{ color: '#059669' }}>24ms</span> • Frame Sync: <span style={{ color: '#059669' }}>30 FPS Active</span>
        </div>
      </div>

      {/* ── Snapshot Audit Result Modal ───────────────────────────────────── */}
      {snapshotResult && (
        <div
          onClick={() => setSnapshotResult(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              boxShadow: '0 16px 50px rgba(0,0,0,0.15)',
              borderRadius: 16,
              width: '100%',
              maxWidth: 680,
              padding: 24,
            }}
          >
            <div className="flex-between mb-16">
              <div>
                <span className="badge badge-success">CCTV SNAPSHOT AUDITED</span>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', marginTop: 4 }}>
                  Instant AI Safety Audit Results
                </div>
              </div>
              <button className="btn btn-outline btn-sm" onClick={() => setSnapshotResult(null)}>✕ Close</button>
            </div>

            {/* Annotated Snapshot */}
            {snapshotResult.result?.annotated_image && (
              <div style={{ borderRadius: 10, overflow: 'hidden', maxHeight: 300, marginBottom: 16, background: '#000' }}>
                <img
                  src={`data:image/jpeg;base64,${snapshotResult.result.annotated_image}`}
                  alt="Snapshot detection"
                  style={{ width: '100%', height: 300, objectFit: 'contain' }}
                />
              </div>
            )}

            {/* Quick Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
              <div style={{ background: '#ecfdf5', borderRadius: 8, padding: 10, textAlign: 'center', border: '1px solid #a7f3d0' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#059669' }}>{snapshotResult.result?.worker_count || 1}</div>
                <div style={{ fontSize: 10, color: '#64748b' }}>Workers Found</div>
              </div>
              <div style={{ background: '#fef2f2', borderRadius: 8, padding: 10, textAlign: 'center', border: '1px solid #fecaca' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#dc2626' }}>{snapshotResult.result?.violation_count || 0}</div>
                <div style={{ fontSize: 10, color: '#64748b' }}>Violations</div>
              </div>
              <div style={{ background: '#fffbeb', borderRadius: 8, padding: 10, textAlign: 'center', border: '1px solid #fde68a' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#d97706' }}>{snapshotResult.result?.compliance_rate || 100}%</div>
                <div style={{ fontSize: 10, color: '#64748b' }}>Compliance</div>
              </div>
            </div>

            <p style={{ fontSize: 12, color: '#475569', marginBottom: 16 }}>
              Snapshot saved to detection database. Bounding boxes, PPE checklist, and audit records generated.
            </p>

            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setSnapshotResult(null)}>
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

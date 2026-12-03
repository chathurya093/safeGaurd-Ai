import axios from 'axios';

// IPv4 backend address (bypasses Windows IPv6 [::1] connection issues)
export const BACKEND_URL = (typeof window !== 'undefined' && window.location)
  ? `${window.location.protocol}//${window.location.hostname || '127.0.0.1'}:8000`
  : 'http://127.0.0.1:8000';

const DIRECT_BACKEND = 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: '', // Relative URL for Vite proxy (/api/* -> http://127.0.0.1:8000)
  timeout: 300000, // 5 min for video processing
});

// Resilient Fallback Interceptor:
// If Vite proxy has a network failure or ECONNREFUSED (500/502/504),
// transparently retry directly to http://127.0.0.1:8000
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (!originalRequest) return Promise.reject(error);

    // Identify proxy crashes, gateway errors, or direct connection refused
    const isProxyFailure = error.response && [500, 502, 503, 504].includes(error.response.status);
    const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.message?.includes('Network Error');

    if ((isProxyFailure || isNetworkError) && !originalRequest._retryDirect) {
      originalRequest._retryDirect = true;
      // Re-route request directly to backend
      originalRequest.baseURL = DIRECT_BACKEND;
      try {
        return await axios(originalRequest);
      } catch (directError) {
        // If direct to 127.0.0.1 also failed, try BACKEND_URL if different
        if (BACKEND_URL !== DIRECT_BACKEND && !originalRequest._retryFallback) {
          originalRequest._retryFallback = true;
          originalRequest.baseURL = BACKEND_URL;
          try {
            return await axios(originalRequest);
          } catch (fallbackError) {
            // All direct attempts failed
          }
        }

        const enhancedError = new Error(
          'Cannot connect to SafeGuard AI backend (FastAPI port 8000). Please run start.bat to launch the backend server.'
        );
        enhancedError.isNetworkError = true;
        enhancedError.original = directError;
        return Promise.reject(enhancedError);
      }
    }
    return Promise.reject(error);
  }
);

// Comprehensive Health check probe across all endpoints
export const checkHealth = async () => {
  const candidates = [
    '/api/health',
    'http://127.0.0.1:8000/api/health',
    `${BACKEND_URL}/api/health`,
    'http://localhost:8000/api/health',
  ];

  for (const url of candidates) {
    try {
      const res = await axios.get(url, { timeout: 2000 });
      if (res.data && (res.data.status === 'healthy' || res.status === 200)) {
        return { ok: true, data: res.data, url };
      }
    } catch {
      // Continue to next candidate
    }
  }

  // If candidate checks failed, trigger auto-wake via Vite dev server
  try {
    const wake = await axios.get('/api/__wake_backend', { timeout: 12000 });
    if (wake.data && wake.data.ok) {
      return { ok: true, data: { status: 'healthy', woke: true }, url: '/api/health' };
    }
  } catch {
    // Wake endpoint unavailable or server starting
  }

  return { ok: false };
};

// Upload file for detection
export const uploadFile = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post('/api/detect/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (e.total) {
        const pct = Math.round((e.loaded / e.total) * 100);
        onProgress && onProgress(pct);
      }
    },
  });
  return res.data;
};

// Poll session status
export const getSession = async (sessionId) => {
  const res = await api.get(`/api/sessions/${sessionId}`);
  return res.data;
};

// List sessions
export const listSessions = async (skip = 0, limit = 20) => {
  const res = await api.get('/api/sessions', { params: { skip, limit } });
  return res.data;
};

// Delete session
export const deleteSession = async (sessionId) => {
  const res = await api.delete(`/api/sessions/${sessionId}`);
  return res.data;
};

// Dashboard stats
export const getDashboardStats = async () => {
  const res = await api.get('/api/dashboard/stats');
  return res.data;
};

// Download PDF report
export const downloadPDF = (sessionId) => {
  window.open(`${DIRECT_BACKEND}/api/reports/${sessionId}/pdf`, '_blank');
};

// Download CSV report
export const downloadCSV = (sessionId) => {
  window.open(`${DIRECT_BACKEND}/api/reports/${sessionId}/csv`, '_blank');
};

export default api;

const M1_API_BASE = '/api';

export const authApi = {
  async login(username, password) {
    const res = await fetch(`${M1_API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Login failed');
    return data;
  },
  async register(username, email, password, fullName = '') {
    const res = await fetch(`${M1_API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, full_name: fullName })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Registration failed');
    return data;
  },
  async getBackups() {
    const res = await fetch(`${M1_API_BASE}/auth/backups`);
    return res.json();
  },
  async triggerBackup(reason = 'MANUAL') {
    const res = await fetch(`${M1_API_BASE}/auth/trigger-backup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason })
    });
    return res.json();
  }
};

const defaultBaseUrl = 'http://localhost:5000/api';

let accessToken = null;

export const api = {
  baseURL: defaultBaseUrl,
  setAccessToken(token) {
    accessToken = token;
  },
  getAccessToken() {
    return accessToken;
  },
  async get(path) {
    const headers = {};
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
    return fetch(`${defaultBaseUrl}${path}`, { headers });
  },
  async post(path, body) {
    const headers = { 'Content-Type': 'application/json' };
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
    return fetch(`${defaultBaseUrl}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
  },
  async login(email, password, rememberMe) {
    const res = await fetch(`${defaultBaseUrl}/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, rememberMe }),
    });
    if (!res.ok) {
      throw new Error('Login failed');
    }
    const data = await res.json();
    api.setAccessToken(data.access_token);
    return data;
  },
  async logout() {
    await fetch(`${defaultBaseUrl}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    api.setAccessToken(null);
  },
  async getPeriods() {
    const headers = {};
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
    const res = await fetch(`${defaultBaseUrl}/periods`, { headers, credentials: 'include' });
    return res.json();
  },
  async addPeriod(log_date) {
    const headers = { 'Content-Type': 'application/json' };
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
    const res = await fetch(`${defaultBaseUrl}/periods`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({ log_date }),
    });
    return res.json();
  },
  async removePeriod(id) {
    const headers = {};
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
    const res = await fetch(`${defaultBaseUrl}/periods/${id}`, {
      method: 'DELETE',
      headers,
      credentials: 'include',
    });
    return res.status;
  },
};

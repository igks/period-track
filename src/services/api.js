const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL;
// In dev, route API calls through the Vite proxy (/api) so the browser uses its
// own origin instead of hitting the API host directly (avoids CORS/IPv6 issues).
const defaultBaseUrl =
  import.meta.env.DEV && /^https?:\/\/(localhost|127\.0\.0\.1)/.test(configuredBaseUrl ?? '')
    ? '/api'
    : (configuredBaseUrl ?? '/api');

let accessToken = null;

function authOptions(options = {}) {
  const headers = { ...(options.headers || {}) };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  return { ...options, headers, credentials: 'include' };
}

async function request(path, options = {}) {
  let res = await fetch(`${defaultBaseUrl}${path}`, authOptions(options));
  if (res.status === 401) {
    const refreshed = await api.refresh();
    if (refreshed) {
      res = await fetch(`${defaultBaseUrl}${path}`, authOptions(options));
    }
  }
  return res;
}

function normalizePeriods(records) {
  const rows = Array.isArray(records) ? records : [];
  return rows
    .map((record) => ({ ...record, date: record.date ?? record.log_date }))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((record, i) => ({ ...record, index: i + 1 }));
}

export const api = {
  baseURL: defaultBaseUrl,
  setAccessToken(token) {
    accessToken = token;
  },
  getAccessToken() {
    return accessToken;
  },
  async refresh() {
    const res = await fetch(`${defaultBaseUrl}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!res.ok) {
      accessToken = null;
      return null;
    }
    const data = await res.json().catch(() => null);
    if (!data?.access_token) {
      accessToken = null;
      return null;
    }
    accessToken = data.access_token;
    return data;
  },
  async get(path) {
    return request(path);
  },
  async post(path, body) {
    return request(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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
    await request('/auth/logout', { method: 'POST' });
    api.setAccessToken(null);
  },
  async getPeriods() {
    const res = await request('/periods');
    if (!res.ok) {
      const error = new Error(`periods request failed (${res.status})`);
      error.status = res.status;
      throw error;
    }
    const data = await res.json().catch(() => null);
    if (!Array.isArray(data)) {
      throw new Error('Unexpected periods response');
    }
    return normalizePeriods(data);
  },
  async addPeriod(log_date) {
    const res = await request('/periods', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ log_date }),
    });
    if (!res.ok) {
      throw new Error('Failed to add period');
    }
    return res.json();
  },
  async removePeriod(id) {
    const res = await request(`/periods/${id}`, { method: 'DELETE' });
    return res.status;
  },
};

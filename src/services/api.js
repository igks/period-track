const defaultBaseUrl = 'http://localhost:5000/api';

export const api = {
  baseURL: defaultBaseUrl,
  async get(path) {
    return fetch(`${defaultBaseUrl}${path}`);
  },
  async post(path, body) {
    return fetch(`${defaultBaseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  },
};

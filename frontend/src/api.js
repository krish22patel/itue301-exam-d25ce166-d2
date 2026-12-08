// Backend base URL comes from a Vite environment variable (see .env.example).
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// Small fetch wrapper used by every page.
// Resolves with the parsed JSON body, or throws an Error that carries the
// HTTP status (err.status) and the server's message.
export async function apiRequest(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // An error page from a proxy may not be JSON; fall back to null.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const details = data?.errors ? `: ${data.errors.join(', ')}` : '';
    const error = new Error((data?.message || `Request failed (${response.status})`) + details);
    error.status = response.status;
    throw error;
  }

  return data;
}

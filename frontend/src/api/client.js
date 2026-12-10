const BASE = import.meta.env.VITE_API_URL || '';

export const tokenStore = {
  get: () => localStorage.getItem('vb_token'),
  set: (t) => localStorage.setItem('vb_token', t),
  clear: () => localStorage.removeItem('vb_token'),
};

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, { method = 'GET', body, params } = {}) {
  const clean = params ? Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null) : [];
  const qs = clean.length ? `?${new URLSearchParams(clean)}` : '';
  const token = tokenStore.get();
  let res;
  try {
    res = await fetch(`${BASE}/api${path}${qs}`, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth:expired'));
    throw new ApiError(json.message || 'Request failed', res.status, json.errors);
  }
  return json;
}

export const api = {
  get: (p, params) => request(p, { params }),
  post: (p, body) => request(p, { method: 'POST', body }),
  put: (p, body) => request(p, { method: 'PUT', body }),
  patch: (p, body) => request(p, { method: 'PATCH', body }),
  del: (p) => request(p, { method: 'DELETE' }),
};

export const errorText = (e) =>
  e?.errors?.length ? `${e.message}: ${e.errors.map((x) => `${x.field} – ${x.message}`).join('; ')}` : e?.message || 'Something went wrong';

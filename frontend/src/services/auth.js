const API_BASE = 'http://localhost:5000/api/auth';

export class AuthApiError extends Error {
  constructor(message, { status = 0, errors = null, isNetworkError = false } = {}) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.errors = errors;
    this.isNetworkError = isNetworkError;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new AuthApiError(
      'Unable to reach the server. Please check that the backend is running and try again.',
      { status: 0, isNetworkError: true }
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`;

    throw new AuthApiError(message, {
      status: response.status,
      errors: Array.isArray(data?.errors) ? data.errors : null,
      isNetworkError: response.status >= 500,
    });
  }

  return data;
}

export async function registerUser({ username, email, password }) {
  return request('/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
}

export async function loginUser({ email, password }) {
  return request('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function getCurrentUser() {
  return request('/me', {
    method: 'GET',
  });
}

export async function logoutUser() {
  return request('/logout', {
    method: 'POST',
  });
}

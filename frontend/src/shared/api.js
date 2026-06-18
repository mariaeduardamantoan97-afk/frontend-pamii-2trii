const API_BASE = 'http://localhost:3000';

function authHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

async function handleResponse(response) {
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    const error = await response.json();
    throw new Error(error.message || 'Erro na requisição');
  }
  return response.json();
}

export const api = {
  async post(path, body, authenticated = false) {
    const headers = authenticated ? authHeaders() : { 'Content-Type': 'application/json' };
    const response = await fetch(API_BASE + path, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
    return handleResponse(response);
  },

  async get(path) {
    const response = await fetch(API_BASE + path, {
      headers: authHeaders(),
    });
    return handleResponse(response);
  },

  async patch(path, body) {
    const response = await fetch(API_BASE + path, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(body),
    });
    return handleResponse(response);
  },

  async delete(path) {
    const response = await fetch(API_BASE + path, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return handleResponse(response);
  }
};

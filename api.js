// =====================================================================
// Shared API helper (Presentation tier -> Application tier)
// =====================================================================
const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('pas_token');
}

function getUser() {
  const raw = localStorage.getItem('pas_user');
  return raw ? JSON.parse(raw) : null;
}

function saveSession(token, user) {
  localStorage.setItem('pas_token', token);
  localStorage.setItem('pas_user', JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem('pas_token');
  localStorage.removeItem('pas_user');
}

function logout() {
  clearSession();
  window.location.href = 'index.html';
}

// Generic fetch wrapper that attaches the JWT and parses JSON
async function apiRequest(path, { method = 'GET', body = null, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }
  return data;
}

// Guards for pages that require a logged-in applicant / admin
function requireApplicantAuth() {
  const user = getUser();
  if (!user || !getToken() || user.role !== 'applicant') {
    window.location.href = 'login.html';
  }
}

function requireAdminAuth() {
  const user = getUser();
  if (!user || !getToken() || user.role !== 'admin') {
    window.location.href = 'admin-login.html';
  }
}

function statusBadgeClass(status) {
  const map = {
    'Submitted': 'badge-submitted',
    'Under Review': 'badge-review',
    'Appointment Scheduled': 'badge-scheduled',
    'Police Verification Pending': 'badge-pending',
    'Police Verification Cleared': 'badge-cleared',
    'Approved': 'badge-approved',
    'Rejected': 'badge-rejected',
    'Passport Issued': 'badge-issued'
  };
  return map[status] || 'badge-submitted';
}

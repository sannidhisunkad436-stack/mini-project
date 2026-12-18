/* ============================================================
  ServiceMatch – Authentication State Manager
  File: js/auth.js
   ============================================================ */

'use strict';

const SESSION_KEY = 'sm_session';

function getHomePath() {
  return window.location.pathname.includes('/pages/') ? '../index.html' : 'index.html';
}

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function saveSessionUser(userObj) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(userObj));
}

function getSessionUser() {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (e) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

function getSessionRole() {
  const user = getSessionUser();
  return user ? user.role : null;
}

function isLoggedIn() {
  const user = getSessionUser();
  return Boolean(user && user.token);
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = getHomePath();
}

function requireLogin() {
  if (!isLoggedIn()) {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = getHomePath();
    throw new Error('Authentication required');
  }
}

function requireRole(role) {
  requireLogin();
  const current = getSessionRole();
  if (current !== role) {
    alert('Access denied. This page is for ' + role + ' accounts only.');
    window.location.href = getHomePath();
    throw new Error('Unauthorized role');
  }
}

function getDashboardUrl(role) {
  const base = window.location.pathname.includes('/pages/') ? '' : 'pages/';
  if (role === 'customer') return base + 'customer-dashboard.html?v=14';
  if (role === 'provider') return base + 'provider-dashboard.html?v=14';
  if (role === 'admin')    return base + 'admin.html?v=14';
  return 'index.html';
}

window.escapeHtml = escapeHtml;

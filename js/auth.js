/* ============================================================
   ServiceMatch – Authentication State Manager
   File: js/auth.js
   Owner: Engine 3 (Shrusti) – Interface & Access

   PURPOSE
   -------
   Manages who is logged in by reading/writing to localStorage.

   HOW IT WORKS
   ------------
   After a successful login, we save the user object to
   localStorage under the key 'sm_session'.

   Every page loads auth.js and calls getSessionUser() to
   check who is logged in and what their role is.

   WHEN BACKEND IS READY (Chinmayee – Engine 1)
   ---------------------------------------------
   The backend will return a JWT token after login.
   Replace the sample token with the real JWT.
   The token is already included in every API request header
   (see api.js Section 3).

   NOTE ON REAL SECURITY
   ---------------------
   This frontend session uses localStorage for the demo.
   In production, JWT tokens must also be validated on the
   server side — the backend (Engine 1) enforces all role
   permissions, so a user cannot skip them by editing
   localStorage.
   ============================================================ */

'use strict';

const SESSION_KEY = 'sm_session';

/**
 * saveSessionUser
 * Saves the logged-in user object to localStorage.
 * Called after a successful login response from the backend.
 *
 * @param {object} userObj - { id, name, email, role, token, providerId? }
 */
function saveSessionUser(userObj) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(userObj));
}

/**
 * getSessionUser
 * Reads the logged-in user from localStorage.
 * Returns null if no one is logged in.
 *
 * @returns {object|null}
 */
function getSessionUser() {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

/**
 * getSessionRole
 * Returns the role of the logged-in user, or null.
 * Possible values: 'customer' | 'provider' | 'admin' | null
 *
 * @returns {string|null}
 */
function getSessionRole() {
  const user = getSessionUser();
  return user ? user.role : null;
}

/**
 * isLoggedIn
 * Returns true if someone is logged in.
 *
 * @returns {boolean}
 */
function isLoggedIn() {
  return getSessionUser() !== null;
}

/**
 * logout
 * Clears the session from localStorage and redirects to home.
 */
function logout() {
  localStorage.removeItem(SESSION_KEY);
  // Redirect to index.html from wherever we are
  const isInPagesFolder = window.location.pathname.includes('/pages/');
  window.location.href = isInPagesFolder ? '../index.html' : 'index.html';
}

/**
 * requireLogin
 * If no user is logged in, redirects to index.html.
 * Call this at the top of every dashboard page.
 */
function requireLogin() {
  if (!isLoggedIn()) {
    const isInPagesFolder = window.location.pathname.includes('/pages/');
    window.location.href = isInPagesFolder ? '../index.html' : 'index.html';
  }
}

/**
 * requireRole
 * If the logged-in user does not have the required role,
 * redirects them to index.html.
 * This is a FRONTEND guard. The backend also enforces roles
 * on every API request (server-side authorization, FR3).
 *
 * @param {string} role - 'customer' | 'provider' | 'admin'
 */
function requireRole(role) {
  requireLogin();
  const current = getSessionRole();
  if (current !== role) {
    alert('Access denied. This page is for ' + role + ' accounts only.');
    const isInPagesFolder = window.location.pathname.includes('/pages/');
    window.location.href = isInPagesFolder ? '../index.html' : 'index.html';
  }
}

/**
 * getDashboardUrl
 * Returns the correct dashboard URL for a given role.
 *
 * @param {string} role
 * @returns {string}
 */
function getDashboardUrl(role) {
  const base = window.location.pathname.includes('/pages/') ? '' : 'pages/';
  if (role === 'customer') return base + 'customer-dashboard.html';
  if (role === 'provider') return base + 'provider-dashboard.html';
  if (role === 'admin')    return base + 'admin.html';
  return 'index.html';
}

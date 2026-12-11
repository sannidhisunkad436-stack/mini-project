/* ============================================================
   ServiceMatch – Backend REST API Client
   File: js/api.js
   ============================================================ */

'use strict';

/* ----------------------------------------------------------
   SECTION 1: CONFIGURATION
   ---------------------------------------------------------- */
const API_BASE_URL = 'http://localhost:8080/api';

/* ----------------------------------------------------------
   SECTION 2: SHARED HTTP REQUEST HELPER
   ---------------------------------------------------------- */
async function sendApiRequest(endpoint, method, data) {
  const url = API_BASE_URL + endpoint;
  const user = typeof getSessionUser === 'function' ? getSessionUser() : null;
  const headers = { 'Accept': 'application/json' };

  if (data !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (user && user.token) {
    headers['Authorization'] = 'Bearer ' + user.token;
  }

  const options = { method, headers };
  if (data !== undefined) {
    options.body = JSON.stringify(data);
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch (networkErr) {
    throw new Error('Unable to reach the ServiceMatch server. Please ensure the backend is running on http://localhost:8080.');
  }

  const contentType = response.headers.get('content-type') || '';
  let body = null;
  if (response.status !== 204) {
    if (contentType.includes('application/json')) {
      body = await response.json().catch(() => null);
    } else {
      const text = await response.text().catch(() => '');
      if (text) {
        try {
          body = JSON.parse(text);
        } catch (_) {
          body = { message: text };
        }
      }
    }
  }

  if (response.status === 401 && endpoint !== '/login' && endpoint !== '/register') {
    localStorage.removeItem('sm_session');
    const msg = (body && body.message) ? body.message : 'Your session has expired. Please log in again.';
    if (window.location.pathname.includes('/pages/')) {
      alert(msg);
      window.location.href = '../index.html';
    }
    throw new Error(msg);
  }

  if (!response.ok) {
    const msg = (body && body.message)
      ? body.message
      : (response.statusText || (method + ' ' + endpoint + ' failed (' + response.status + ')'));
    throw new Error(msg);
  }

  return body;
}

function sendGetRequest(endpoint) {
  return sendApiRequest(endpoint, 'GET');
}

function sendPostRequest(endpoint, data) {
  return sendApiRequest(endpoint, 'POST', data);
}

function sendPatchRequest(endpoint, data) {
  return sendApiRequest(endpoint, 'PATCH', data);
}

function sendDeleteRequest(endpoint) {
  return sendApiRequest(endpoint, 'DELETE');
}

/* ----------------------------------------------------------
   SECTION 3: AUTH & ACCOUNT APIs
   ---------------------------------------------------------- */
async function loginUser(email, password, role) {
  return await sendPostRequest('/login', { email, password, role });
}

async function registerUser(data) {
  return await sendPostRequest('/register', data);
}

async function getCurrentUser() {
  return await sendGetRequest('/me');
}

async function updateCustomerAccount(userId, updates) {
  return await sendPatchRequest(`/customers/${userId}`, updates);
}

/* ----------------------------------------------------------
   SECTION 4: PROVIDER SEARCH, PROFILE, SERVICES & AVAILABILITY
   ---------------------------------------------------------- */
async function getVerifiedProviders() {
  return await sendGetRequest('/providers/verified');
}

async function searchProviders(filters) {
  return await sendPostRequest('/providers/search', filters);
}

async function getProviderById(providerId) {
  return await sendGetRequest(`/providers/${providerId}`);
}

async function getProviderServices(providerId) {
  return await sendGetRequest(`/providers/${providerId}/services`);
}

async function addProviderService(providerId, serviceData) {
  return await sendPostRequest(`/providers/${providerId}/services`, serviceData);
}

async function updateProviderService(serviceId, serviceData) {
  return await sendPatchRequest(`/services/${serviceId}`, serviceData);
}

async function deleteProviderService(serviceId) {
  return await sendDeleteRequest(`/services/${serviceId}`);
}

async function getProviderReviews(providerId) {
  return await sendGetRequest(`/providers/${providerId}/reviews`);
}

async function updateProviderProfile(providerId, updates) {
  const experience = Number(updates.experience);
  const startingPrice = Number(updates.startingPrice);
  if (!Number.isFinite(experience) || experience < 0) {
    throw new Error('Experience must be 0 or greater.');
  }
  if (!Number.isFinite(startingPrice) || startingPrice < 0) {
    throw new Error('Starting price cannot be negative (FR27).');
  }

  return await sendPatchRequest(`/providers/${providerId}`, {
    businessName: updates.businessName,
    experience,
    startingPrice,
    location: updates.location,
    description: updates.description
  });
}

async function updateProviderAvailability(providerId, slots) {
  const normalizedSlots = Array.isArray(slots)
    ? slots
        .map(s => ({ date: String(s.date || '').trim(), time: String(s.time || '').trim() }))
        .filter(s => s.date && s.time)
    : [];

  return await sendPatchRequest(`/providers/${providerId}/availability`, {
    slots: normalizedSlots
  });
}

/* ----------------------------------------------------------
   SECTION 5: SERVICE REQUESTS, REVIEWS & REPORTS
   ---------------------------------------------------------- */
async function getCustomerRequests(customerId) {
  return await sendGetRequest(`/customers/${customerId}/requests`);
}

async function getProviderRequests(providerId) {
  return await sendGetRequest(`/providers/${providerId}/requests`);
}

async function submitServiceRequest(requestData) {
  return await sendPostRequest('/requests', requestData);
}

async function updateRequestStatus(requestId, status) {
  return await sendPatchRequest(`/requests/${requestId}`, { status });
}

async function submitReview({ requestId, rating, comment }) {
  return await sendPostRequest('/reviews', {
    requestId,
    rating,
    comment
  });
}

async function submitReport(report) {
  return await sendPostRequest('/reports', {
    type: report.type,
    targetId: report.targetId,
    reason: report.reason
  });
}

/* ----------------------------------------------------------
   SECTION 6: CATEGORY & ADMIN MANAGEMENT APIs
   ---------------------------------------------------------- */
async function getActiveCategories() {
  return await sendGetRequest('/categories');
}

async function getAllCategoriesForAdmin() {
  return await sendGetRequest('/admin/categories');
}

async function addCategory(categoryData) {
  const name = (categoryData.name || '').trim();
  const description = (categoryData.description || '').trim();
  if (!name) {
    throw new Error('Category name is required');
  }
  return await sendPostRequest('/admin/categories', { name, description });
}

async function updateCategory(categoryId, updates) {
  const name = (updates.name || '').trim();
  const description = (updates.description || '').trim();
  if (!name) {
    throw new Error('Category name is required');
  }
  return await sendPatchRequest(`/admin/categories/${categoryId}`, { name, description });
}

async function updateCategoryStatus(categoryId, isActive) {
  return await sendPatchRequest(`/admin/categories/${categoryId}/status`, { isActive });
}

async function getAllProvidersForAdmin() {
  return await sendGetRequest('/admin/providers');
}

async function getAllRequestsForAdmin() {
  return await sendGetRequest('/admin/requests');
}

async function getReports() {
  return await sendGetRequest('/reports');
}

async function getActivityLogs() {
  return await sendGetRequest('/admin/activity-logs');
}

async function updateProviderStatus(providerId, isActive) {
  return await sendPatchRequest(`/providers/${providerId}`, { isActive });
}

async function updateProviderVerification(providerId, verificationStatus) {
  if (verificationStatus !== 'verified' && verificationStatus !== 'rejected') {
    throw new Error('Invalid verification status');
  }
  return await sendPatchRequest(`/providers/${providerId}/verification`, { verificationStatus });
}

async function resolveReport(reportId, action) {
  return await sendPatchRequest(`/reports/${reportId}`, { action });
}

// Expose globals needed by inline/page scripts
window.registerUser = registerUser;
window.submitReview = submitReview;

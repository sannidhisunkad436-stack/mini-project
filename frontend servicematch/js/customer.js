/* ============================================================
  ServiceMatch – Customer Dashboard Logic
  File: js/customer.js
   ============================================================ */

'use strict';

let currentUser        = null;
let allRequests        = [];
let verifiedProviders  = [];
let providerServices   = [];
let selectedRating     = 0;
let preselectedProvId  = null;

async function initCustomerDashboard() {
  try {
    requireRole('customer');
  } catch (_) {
    return;
  }

  currentUser = getSessionUser();
  updateHeaderUser();
  prefillAccountForm();
  setupTabs();

  const logoutBtn = document.getElementById('cust-logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);

  const params = new URLSearchParams(window.location.search);
  if (params.get('tab') === 'new-request') {
    activateTab('new-request');
    const pid = localStorage.getItem('sm_request_provider_id');
    if (pid) {
      preselectedProvId = Number(pid);
    }
    localStorage.removeItem('sm_request_provider_id');
    localStorage.removeItem('sm_request_provider_name');
  }

  const reqDateInput = document.getElementById('req-date');
  if (reqDateInput) {
    reqDateInput.min = new Date().toISOString().split('T')[0];
  }

  document.getElementById('req-provider').addEventListener('change', handleProviderSelectChange);
  document.getElementById('form-new-request').addEventListener('submit', handleNewRequest);
  document.getElementById('form-account-update').addEventListener('submit', handleAccountUpdate);

  // Delegated listeners for dynamically rendered requests & review controls
  document.getElementById('requests-container').addEventListener('click', handleRequestCardClick);
  document.getElementById('review-eligible-list').addEventListener('click', handleReviewAreaClick);

  try {
    const freshUser = await getCurrentUser();
    if (freshUser) {
      currentUser = Object.assign({}, currentUser, freshUser);
      saveSessionUser(currentUser);
      updateHeaderUser();
      prefillAccountForm();
    }
  } catch (err) {
    console.warn('Could not refresh user profile:', err);
  }

  await Promise.all([
    loadVerifiedProvidersDropdown(),
    loadRequests()
  ]);
}

function updateHeaderUser() {
  if (!currentUser) return;
  const firstName = (currentUser.name || 'Customer').trim().split(' ')[0];
  document.getElementById('dash-welcome').textContent = 'Welcome back, ' + currentUser.name + '!';
  document.getElementById('dash-email').textContent   = currentUser.email || '';
  document.getElementById('nav-user-name').textContent = 'Hi, ' + firstName;
}

/* ----------------------------------------------------------
  TAB SWITCHING
   ---------------------------------------------------------- */
function setupTabs() {
  const tabs   = document.querySelectorAll('.dash-tab');
  const panels = document.querySelectorAll('.tab-panel');

  tabs.forEach(function(tab) {
    tab.addEventListener('click', function() {
      const target = tab.dataset.tab;
      tabs.forEach(function(t)   { t.classList.remove('active'); });
      panels.forEach(function(p) { p.classList.remove('active'); });
      tab.classList.add('active');
      document.getElementById('tab-' + target).classList.add('active');
    });
  });
}

function activateTab(tabName) {
  const tabs   = document.querySelectorAll('.dash-tab');
  const panels = document.querySelectorAll('.tab-panel');
  tabs.forEach(function(t)   { t.classList.remove('active'); });
  panels.forEach(function(p) { p.classList.remove('active'); });

  const tab = document.querySelector('[data-tab="' + tabName + '"]');
  if (tab) tab.classList.add('active');
  const panel = document.getElementById('tab-' + tabName);
  if (panel) panel.classList.add('active');
}

/* ----------------------------------------------------------
  PROVIDER & SERVICE DROPDOWNS FOR NEW REQUEST (Task 7)
   ---------------------------------------------------------- */
async function loadVerifiedProvidersDropdown() {
  const provSelect = document.getElementById('req-provider');
  const svcSelect  = document.getElementById('req-service');
  if (!provSelect || !svcSelect) return;

  try {
    verifiedProviders = await getVerifiedProviders();
    provSelect.innerHTML = '';

    const defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = verifiedProviders.length > 0
      ? 'Select a verified provider'
      : 'No verified providers available';
    provSelect.appendChild(defaultOpt);

    verifiedProviders.forEach(function(p) {
      const opt = document.createElement('option');
      opt.value = String(p.id);
      const loc = p.location ? ' — ' + p.location : '';
      const biz = p.businessName && p.businessName !== p.name ? ' (' + p.businessName + ')' : '';
      opt.textContent = p.name + biz + loc;
      provSelect.appendChild(opt);
    });

    if (preselectedProvId && verifiedProviders.some(p => Number(p.id) === preselectedProvId)) {
      provSelect.value = String(preselectedProvId);
      await loadServicesForSelectedProvider(preselectedProvId);
    } else {
      resetServiceDropdown('Select a provider first');
    }
  } catch (err) {
    console.error('Failed to load verified providers:', err);
    resetServiceDropdown('Could not load providers');
  }
}

function resetServiceDropdown(placeholderText) {
  const svcSelect = document.getElementById('req-service');
  if (!svcSelect) return;
  svcSelect.innerHTML = '';
  const opt = document.createElement('option');
  opt.value = '';
  opt.textContent = placeholderText;
  svcSelect.appendChild(opt);
}

async function handleProviderSelectChange(event) {
  const pid = Number(event.target.value);
  if (!pid) {
    providerServices = [];
    resetServiceDropdown('Select a provider first');
    return;
  }
  await loadServicesForSelectedProvider(pid);
}

async function loadServicesForSelectedProvider(providerId) {
  const svcSelect = document.getElementById('req-service');
  resetServiceDropdown('Loading services…');

  try {
    providerServices = await getProviderServices(providerId);
    svcSelect.innerHTML = '';

    if (!Array.isArray(providerServices) || providerServices.length === 0) {
      resetServiceDropdown('No services available for this provider');
      return;
    }

    const defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = 'Select a service';
    svcSelect.appendChild(defaultOpt);

    providerServices.forEach(function(s) {
      const opt = document.createElement('option');
      opt.value = String(s.id);
      opt.dataset.serviceName = s.serviceName;
      opt.textContent = s.serviceName + ' (' + s.categoryName + ' — ₹' + s.price + ')';
      svcSelect.appendChild(opt);
    });

    if (providerServices.length === 1) {
      svcSelect.value = String(providerServices[0].id);
    }
  } catch (err) {
    console.error('Failed to load services:', err);
    resetServiceDropdown('Could not load services');
  }
}

/* ----------------------------------------------------------
  LOAD AND DISPLAY REQUESTS (FR20)
   ---------------------------------------------------------- */
async function loadRequests() {
  try {
    allRequests = await getCustomerRequests(currentUser.id);
    renderRequests();
    updateStats();
    renderReviewEligibleList();
  } catch (err) {
    document.getElementById('requests-container').innerHTML =
      '<div class="empty-state"><p>Could not load requests: ' + escapeHtml(err.message) + '</p></div>';
  }
}

function updateStats() {
  document.getElementById('stat-total').textContent = allRequests.length;
  document.getElementById('stat-pending').textContent =
    allRequests.filter(r => r.status === 'pending').length;
  document.getElementById('stat-accepted').textContent =
    allRequests.filter(r => r.status === 'accepted').length;
  document.getElementById('stat-completed').textContent =
    allRequests.filter(r => r.status === 'completed').length;
}

function statusLabel(status) {
  const map = {
    pending:   { text: 'Pending',   cls: 'status-pending'   },
    accepted:  { text: 'Accepted',  cls: 'status-accepted'  },
    completed: { text: 'Completed', cls: 'status-completed' },
    rejected:  { text: 'Rejected',  cls: 'status-rejected'  },
    cancelled: { text: 'Cancelled', cls: 'status-rejected'  }
  };
  return map[status] || { text: status, cls: '' };
}

function renderRequests() {
  const container = document.getElementById('requests-container');

  if (allRequests.length === 0) {
    container.innerHTML =
      '<div class="empty-state">' +
      '<p>You have not sent any service requests yet.</p>' +
      '<p><a href="../index.html#search">Search for a provider</a> and send your first request!</p>' +
      '</div>';
    return;
  }

  container.innerHTML = allRequests.map(function(req) {
    const sl = statusLabel(req.status);
    let actions = '';
    if (req.status === 'pending') {
      actions = `
        <button type="button" class="btn btn-danger btn-sm"
                data-action="cancel-request" data-request-id="${Number(req.id)}">
          Cancel Request
        </button>`;
    } else if (req.status === 'completed' && !req.hasReview) {
      actions = `
        <button type="button" class="btn btn-success btn-sm"
                data-action="go-review" data-request-id="${Number(req.id)}">
          ⭐ Write Review
        </button>`;
    } else if (req.status === 'completed' && req.hasReview) {
      actions = `
        <span class="text-muted">✅ Review submitted (${Number(req.rating) || 0}/5)</span>
        <button type="button" class="btn btn-danger btn-sm"
                data-action="report-review" data-request-id="${Number(req.id)}">
          🚩 Report Review
        </button>`;
    }

    return `
      <div class="request-card status-${escapeHtml(req.status)}" id="reqcard-${Number(req.id)}">
        <div class="request-card-header">
          <div>
            <div class="request-card-title">${escapeHtml(req.service)}</div>
            <div class="request-card-sub">Provider: <strong>${escapeHtml(req.providerName)}</strong></div>
          </div>
          <span class="status-badge ${escapeHtml(sl.cls)}">${escapeHtml(sl.text)}</span>
        </div>

        <div class="request-card-details">
          <span>📅 Date: ${escapeHtml(req.preferredDate)}</span>
          <span>🕐 Time: ${escapeHtml(req.preferredTime)}</span>
          <span>📍 Location: ${escapeHtml(req.location)}</span>
          <span>🔧 Mode: ${escapeHtml(req.serviceMode)}</span>
          <span style="grid-column:1/3">📝 ${escapeHtml(req.description)}</span>
          <span>🗓 Submitted: ${escapeHtml(req.submittedOn)}</span>
        </div>

        <div class="request-card-actions">
          ${actions}
        </div>
      </div>`;
  }).join('');
}

async function handleRequestCardClick(e) {
  const btn = e.target.closest('button');
  if (!btn) return;
  const action = btn.dataset.action;
  const requestId = Number(btn.dataset.requestId);

  if (action === 'go-review') {
    goToReview(requestId);
  } else if (action === 'report-review') {
    await reportReview(requestId);
  } else if (action === 'cancel-request') {
    if (!confirm('Are you sure you want to cancel this pending request?')) return;
    try {
      await updateRequestStatus(requestId, 'cancelled');
      await loadRequests();
    } catch (err) {
      alert('Could not cancel request: ' + err.message);
    }
  }
}

function goToReview(requestId) {
  activateTab('write-review');
  renderReviewForm(requestId);
}

/* ----------------------------------------------------------
  REVIEW ELIGIBLE LIST + FORM (FR22)
   ---------------------------------------------------------- */
function renderReviewEligibleList() {
  const eligible = allRequests.filter(r => r.status === 'completed' && !r.hasReview);
  const container = document.getElementById('review-eligible-list');

  if (eligible.length === 0) {
    container.innerHTML =
      '<div class="empty-state">' +
      '<p>No completed requests are waiting for a review.</p>' +
      '<p class="text-muted">Reviews can only be submitted for completed service requests (FR22).</p>' +
      '</div>';
    return;
  }

  container.innerHTML = eligible.map(function(req) {
    return `
      <div class="request-card status-completed" style="margin-bottom:12px;">
        <div class="request-card-header">
          <div>
            <div class="request-card-title">${escapeHtml(req.service)}</div>
            <div class="request-card-sub">Provider: <strong>${escapeHtml(req.providerName)}</strong> | Date: ${escapeHtml(req.preferredDate)}</div>
          </div>
          <span class="status-badge status-completed">Completed</span>
        </div>
        <button type="button" class="btn btn-primary btn-sm"
                data-action="open-review-form" data-request-id="${Number(req.id)}">
          Write Review for this Request
        </button>
      </div>`;
  }).join('') + '<div id="active-review-form"></div>';
}

function renderReviewForm(requestId) {
  const req = allRequests.find(r => Number(r.id) === Number(requestId));
  if (!req) return;

  selectedRating = 0;
  const formArea = document.getElementById('active-review-form') ||
                  document.getElementById('review-eligible-list');

  formArea.innerHTML = `
    <div class="review-form" id="review-form-${Number(req.id)}">
      <h3>Review for: ${escapeHtml(req.service)} — ${escapeHtml(req.providerName)}</h3>

      <label style="font-weight:600;font-size:13px;display:block;margin-bottom:8px;">
        Your Rating (1 to 5 stars) *
      </label>
      <div class="star-rating" id="star-rating-${Number(req.id)}">
        ${[1, 2, 3, 4, 5].map(function(n) {
          return `<button type="button" class="star-btn" data-action="select-star"
                          data-value="${n}" data-request-id="${Number(req.id)}">★</button>`;
        }).join('')}
      </div>
      <p id="rating-label-${Number(req.id)}" class="text-muted" style="margin-bottom:12px;">
        Click a star to rate
      </p>

      <label style="font-weight:600;font-size:13px;display:block;margin-bottom:5px;">
        Your Review *
      </label>
      <textarea id="review-comment-${Number(req.id)}"
                placeholder="Share your experience with this provider…"></textarea>

      <div style="display:flex;gap:10px;">
        <button type="button" class="btn btn-primary"
                data-action="submit-review" data-request-id="${Number(req.id)}">
          Submit Review
        </button>
        <button type="button" class="btn btn-secondary"
                data-action="cancel-review" data-request-id="${Number(req.id)}">
          Cancel
        </button>
      </div>

      <p class="text-muted mt-16" style="font-size:12px;">
        FR22: One review per completed request. Rating must be 1–5. Only verified customers can review.
      </p>
    </div>`;
}

async function handleReviewAreaClick(e) {
  const btn = e.target.closest('button');
  if (!btn) return;
  const action = btn.dataset.action;
  const requestId = Number(btn.dataset.requestId);

  if (action === 'open-review-form') {
    renderReviewForm(requestId);
  } else if (action === 'select-star') {
    selectStar(Number(btn.dataset.value), requestId);
  } else if (action === 'submit-review') {
    await submitReviewForm(requestId);
  } else if (action === 'cancel-review') {
    const el = document.getElementById('review-form-' + requestId);
    if (el) el.remove();
  }
}

function selectStar(value, requestId) {
  selectedRating = value;
  const container = document.getElementById('star-rating-' + requestId);
  const label     = document.getElementById('rating-label-' + requestId);
  const labels    = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

  container.querySelectorAll('.star-btn').forEach(function(btn) {
    btn.classList.toggle('selected', Number(btn.dataset.value) <= value);
  });
  label.textContent = value + ' / 5 — ' + labels[value];
}

async function submitReviewForm(requestId) {
  if (selectedRating < 1 || selectedRating > 5) {
    alert('Please select a star rating (1 to 5) before submitting.');
    return;
  }
  const commentEl = document.getElementById('review-comment-' + requestId);
  const comment = commentEl ? commentEl.value.trim() : '';
  if (!comment) {
    alert('Please write a short review before submitting.');
    return;
  }

  try {
    await submitReview({
      requestId,
      rating: selectedRating,
      comment
    });
    alert('Review submitted successfully! Thank you for your feedback.');
    await loadRequests();
    activateTab('my-requests');
  } catch (err) {
    alert('Could not submit review: ' + err.message);
  }
}

async function reportReview(requestId) {
  const reason = prompt('Please enter the reason for reporting this review:');
  if (!reason || !reason.trim()) return;

  try {
    await submitReport({
      type: 'review',
      targetId: Number(requestId),
      reason: reason.trim()
    });
    alert('Review reported successfully. The admin will review it.');
  } catch (err) {
    alert('Could not report review: ' + err.message);
  }
}

/* ----------------------------------------------------------
  NEW SERVICE REQUEST (FR19)
   ---------------------------------------------------------- */
async function handleNewRequest(event) {
  event.preventDefault();
  const form = event.target;

  const provSelect    = form.querySelector('#req-provider');
  const svcSelect     = form.querySelector('#req-service');
  const providerId    = Number(provSelect.value);
  const serviceId     = Number(svcSelect.value);
  const selectedSvc   = svcSelect.options[svcSelect.selectedIndex];
  const serviceName   = selectedSvc ? (selectedSvc.dataset.serviceName || selectedSvc.textContent) : '';
  const preferredDate = form.querySelector('#req-date').value;
  const preferredTime = form.querySelector('#req-time').value;
  const location      = form.querySelector('#req-location').value.trim();
  const serviceMode   = form.querySelector('#req-mode').value;
  const description   = form.querySelector('#req-desc').value.trim();

  if (!providerId || !serviceId || !preferredDate || !preferredTime || !location || !serviceMode || !description) {
    alert('Please select a provider, a service, and fill in all required fields.');
    return;
  }
  const todayStr = new Date().toISOString().split('T')[0];
  if (preferredDate < todayStr) {
    alert('Cannot book a service for a past date. Please choose today or a future date.');
    return;
  }

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled    = true;
  btn.textContent = 'Submitting…';

  try {
    await submitServiceRequest({
      providerId,
      serviceId,
      service: serviceName,
      preferredDate,
      preferredTime,
      location,
      serviceMode,
      description
    });
    alert('Service request submitted successfully!\n\nThe provider will review and accept or reject it.\nYou can track the status in "My Requests".');
    form.reset();
    resetServiceDropdown('Select a provider first');
    await loadRequests();
    activateTab('my-requests');
  } catch (err) {
    alert('Could not submit request: ' + err.message);
  } finally {
    btn.disabled    = false;
    btn.textContent = 'Submit Request';
  }
}

/* ----------------------------------------------------------
  ACCOUNT UPDATE (FR4)
   ---------------------------------------------------------- */
async function handleAccountUpdate(event) {
  event.preventDefault();

  const name    = document.getElementById('acc-name').value.trim();
  const email   = document.getElementById('acc-email').value.trim();
  const phone   = document.getElementById('acc-phone').value.trim();
  const oldPass = document.getElementById('acc-old-pass').value;
  const newPass = document.getElementById('acc-new-pass').value;

  if (name.length < 2) { alert('Please enter a valid full name.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { alert('Invalid email address.'); return; }
  if (phone && !/^\d{10}$/.test(phone)) { alert('Phone must be 10 digits.'); return; }
  if (newPass && !oldPass)               { alert('Please enter your current password to set a new password.'); return; }
  if (newPass && newPass.length < 6)     { alert('New password must be at least 6 characters.'); return; }

  const btn = event.target.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Updating…';

  try {
    const updated = await updateCustomerAccount(currentUser.id, {
      name,
      email,
      phone,
      oldPassword: oldPass,
      newPassword: newPass
    });

    currentUser = Object.assign({}, currentUser, updated);
    saveSessionUser(currentUser);
    updateHeaderUser();
    document.getElementById('acc-old-pass').value = '';
    document.getElementById('acc-new-pass').value = '';

    alert('Account updated successfully!');
  } catch (err) {
    alert('Could not update account: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Update Account';
  }
}

function prefillAccountForm() {
  if (currentUser) {
    document.getElementById('acc-name').value  = currentUser.name  || '';
    document.getElementById('acc-email').value = currentUser.email || '';
    document.getElementById('acc-phone').value = currentUser.phone || '';
  }
}

window.addEventListener('DOMContentLoaded', initCustomerDashboard);

/* ============================================================
   ServiceMatch – Customer Dashboard Logic
   File: js/customer.js
   Owner: Engine 3 (Shrusti) – Interface & Access
   ============================================================ */

'use strict';

/* ----------------------------------------------------------
   SECTION 1: PAGE INIT
   Checks auth, loads user data, sets up tabs and loads requests.
   ---------------------------------------------------------- */

let currentUser        = null;
let allRequests        = [];
let selectedRating     = 0;
let selectedProviderId = null;

function initCustomerDashboard() {
  // Guard: only customer role can access this page (FR3)
  requireRole('customer');

  currentUser = getSessionUser();

  // Fill header
  document.getElementById('dash-welcome').textContent = 'Welcome back, ' + currentUser.name + '!';
  document.getElementById('dash-email').textContent   = currentUser.email;
  document.getElementById('nav-user-name').textContent = 'Hi, ' + currentUser.name.split(' ')[0];

  // Set up tab navigation
  setupTabs();

  // Check if redirected from search with a provider pre-selected
  const params = new URLSearchParams(window.location.search);
  if (params.get('tab') === 'new-request') {
    activateTab('new-request');
    const pid  = localStorage.getItem('sm_request_provider_id');
    const pnam = localStorage.getItem('sm_request_provider_name');
    if (pid) {
      selectedProviderId = Number(pid);
    }
    if (pnam) {
      document.getElementById('req-provider').value = pnam;
      localStorage.removeItem('sm_request_provider_id');
      localStorage.removeItem('sm_request_provider_name');
    }
  }

  // Clear pre-selected providerId if customer manually changes the provider name
  document.getElementById('req-provider').addEventListener('input', function() {
    selectedProviderId = null;
  });

  // Load data
  loadRequests();

  // Attach form listeners
  document.getElementById('form-new-request').addEventListener('submit', handleNewRequest);
  document.getElementById('form-account-update').addEventListener('submit', handleAccountUpdate);
}

/* ----------------------------------------------------------
   SECTION 2: TAB SWITCHING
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
   SECTION 3: LOAD AND DISPLAY REQUESTS (FR20)
   ---------------------------------------------------------- */

async function loadRequests() {
  try {
    allRequests = await getCustomerRequests(currentUser.id);
    renderRequests();
    updateStats();
    renderReviewEligibleList();
  } catch (err) {
    document.getElementById('requests-container').innerHTML =
      '<div class="empty-state"><p>Could not load requests: ' + err.message + '</p></div>';
  }
}

function updateStats() {
  document.getElementById('stat-total').textContent =
    allRequests.length;
  document.getElementById('stat-pending').textContent =
    allRequests.filter(function(r) { return r.status === 'pending'; }).length;
  document.getElementById('stat-accepted').textContent =
    allRequests.filter(function(r) { return r.status === 'accepted'; }).length;
  document.getElementById('stat-completed').textContent =
    allRequests.filter(function(r) { return r.status === 'completed'; }).length;
}

/**
 * statusLabel
 * Returns a human-readable status and CSS class.
 */
function statusLabel(status) {
  const map = {
    pending:   { text: 'Pending',   cls: 'status-pending'   },
    accepted:  { text: 'Accepted',  cls: 'status-accepted'  },
    completed: { text: 'Completed', cls: 'status-completed' },
    rejected:  { text: 'Rejected',  cls: 'status-rejected'  }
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
    return `
      <div class="request-card status-${req.status}" id="reqcard-${req.id}">
        <div class="request-card-header">
          <div>
            <div class="request-card-title">${req.service}</div>
            <div class="request-card-sub">Provider: <strong>${req.providerName}</strong></div>
          </div>
          <span class="status-badge ${sl.cls}">${sl.text}</span>
        </div>

        <div class="request-card-details">
          <span>📅 Date: ${req.preferredDate}</span>
          <span>🕐 Time: ${req.preferredTime}</span>
          <span>📍 Location: ${req.location}</span>
          <span>🔧 Mode: ${req.serviceMode}</span>
          <span style="grid-column:1/3">📝 ${req.description}</span>
          <span>🗓 Submitted: ${req.submittedOn}</span>
        </div>

        <div class="request-card-actions">
          ${req.status === 'completed' && !req.hasReview
            ? `<button class="btn btn-success btn-sm"
                 onclick="goToReview(${req.id})">
                 ⭐ Write Review
               </button>`
            : ''}
          ${req.status === 'completed' && req.hasReview
  ? `<span class="text-muted">✅ Review submitted</span>
    <button class="btn btn-danger btn-sm"
      onclick="reportReview(${req.id})">
      🚩 Report Review
    </button>`
  : ''}
        </div>
      </div>`;
  }).join('');
}

/** Jump to the Write Review tab, pre-selecting this request */
function goToReview(requestId) {
  activateTab('write-review');
  renderReviewForm(requestId);
}


/* ----------------------------------------------------------
   SECTION 4: REVIEW ELIGIBLE LIST + FORM (FR22)
   Only completed requests without a review show here.
   ---------------------------------------------------------- */

function renderReviewEligibleList() {
  const eligible = allRequests.filter(function(r) {
    return r.status === 'completed' && !r.hasReview;
  });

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
            <div class="request-card-title">${req.service}</div>
            <div class="request-card-sub">Provider: <strong>${req.providerName}</strong>  |  Date: ${req.preferredDate}</div>
          </div>
          <span class="status-badge status-completed">Completed</span>
        </div>
        <button class="btn btn-primary btn-sm" onclick="renderReviewForm(${req.id})">
          Write Review for this Request
        </button>
      </div>`;
  }).join('') + '<div id="active-review-form"></div>';
}

/**
 * renderReviewForm
 * Shows the star rating + comment form for a specific completed request.
 */
function renderReviewForm(requestId) {
  const req = allRequests.find(function(r) { return r.id === requestId; });
  if (!req) return;

  selectedRating = 0;

  const formArea = document.getElementById('active-review-form') ||
                   document.getElementById('review-eligible-list');

  formArea.innerHTML = `
    <div class="review-form" id="review-form-${requestId}">
      <h3>Review for: ${req.service} — ${req.providerName}</h3>

      <label style="font-weight:600;font-size:13px;display:block;margin-bottom:8px;">
        Your Rating (1 to 5 stars) *
      </label>
      <div class="star-rating" id="star-rating-${requestId}">
        ${[1,2,3,4,5].map(function(n) {
          return `<button type="button" class="star-btn" data-value="${n}"
                    onclick="selectStar(${n}, '${requestId}')">★</button>`;
        }).join('')}
      </div>
      <p id="rating-label-${requestId}" class="text-muted" style="margin-bottom:12px;">
        Click a star to rate
      </p>

      <label style="font-weight:600;font-size:13px;display:block;margin-bottom:5px;">
        Your Review *
      </label>
      <textarea id="review-comment-${requestId}"
                placeholder="Share your experience with this provider…"
                style="width:100%;padding:11px;border:1.5px solid #d1d5db;border-radius:7px;
                       font-family:inherit;font-size:14px;resize:vertical;min-height:90px;
                       margin-bottom:14px;"></textarea>

      <div style="display:flex;gap:10px;">
        <button class="btn btn-primary"
                onclick="submitReviewForm(${requestId}, ${req.providerId})">
          Submit Review
        </button>
        <button class="btn btn-secondary"
                onclick="document.getElementById('review-form-${requestId}').remove()">
          Cancel
        </button>
      </div>

      <p class="text-muted mt-16" style="font-size:12px;">
        FR22: One review per completed request. Rating must be 1–5. Only verified customers can review.
      </p>
    </div>`;
}

/**
 * selectStar
 * Highlights stars up to the clicked position.
 */
function selectStar(value, requestId) {
  selectedRating = value;
  const container  = document.getElementById('star-rating-' + requestId);
  const label      = document.getElementById('rating-label-' + requestId);
  const labels     = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

  container.querySelectorAll('.star-btn').forEach(function(btn) {
    btn.classList.toggle('selected', Number(btn.dataset.value) <= value);
  });
  label.textContent = value + ' / 5 — ' + labels[value];
}

/**
 * submitReviewForm
 * Validates and submits the review via api.js.
 * FR22: rating 1–5, one review per completed request.
 * FR27: validate rating range.
 */
async function submitReviewForm(requestId, providerId) {
  if (selectedRating < 1 || selectedRating > 5) {
    alert('Please select a star rating (1 to 5) before submitting.');
    return;
  }
  const comment = document.getElementById('review-comment-' + requestId).value.trim();
  if (!comment) {
    alert('Please write a short review before submitting.');
    return;
  }

  try {
    await submitReview({
      requestId,
      providerId,
      customerId: currentUser.id,
      rating:  selectedRating,
      comment
    });
    alert('Review submitted successfully! Thank you for your feedback.');
    // Reload requests to update hasReview flag
    await loadRequests();
    activateTab('my-requests');
  } catch (err) {
    alert('Could not submit review: ' + err.message);
  }
}
// Report an already-submitted review (FR24)
async function reportReview(requestId) {
  const reason = prompt("Please enter the reason for reporting this review:");

  if (!reason || !reason.trim()) {
    return;
  }

  try {
    await submitReport({
      type: "review",
      targetId: requestId,
      reason: reason.trim(),
      reporterId: currentUser.id
    });

    alert("Review reported successfully. The admin will review it.");
  } catch (err) {
    alert("Could not report review: " + err.message);
  }
}

/* ----------------------------------------------------------
   SECTION 5: NEW SERVICE REQUEST (FR19)
   ---------------------------------------------------------- */

async function handleNewRequest(event) {
  event.preventDefault();
  const form = event.target;

  const providerName  = form.querySelector('#req-provider').value.trim();
  const service       = form.querySelector('#req-service').value.trim();
  const preferredDate = form.querySelector('#req-date').value;
  const preferredTime = form.querySelector('#req-time').value;
  const location      = form.querySelector('#req-location').value.trim();
  const serviceMode   = form.querySelector('#req-mode').value;
  const description   = form.querySelector('#req-desc').value.trim();

  if (!providerName || !service || !preferredDate || !preferredTime || !location || !serviceMode || !description) {
    alert('Please fill in all required fields.');
    return;
  }

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled    = true;
  btn.textContent = 'Submitting…';

  try {
    await submitServiceRequest({
      customerId:   currentUser.id,
      customerName: currentUser.name,
      providerId:   selectedProviderId,
      providerName,
      service,
      preferredDate,
      preferredTime,
      location,
      serviceMode,
      description
    });
    selectedProviderId = null;
    alert('Service request submitted successfully!\n\nThe provider will review and accept or reject it.\nYou can track the status in "My Requests".');
    form.reset();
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
   SECTION 6: ACCOUNT UPDATE (FR4)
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

    document.getElementById('dash-welcome').textContent = 'Welcome back, ' + currentUser.name + '!';
    document.getElementById('dash-email').textContent   = currentUser.email;
    document.getElementById('nav-user-name').textContent = 'Hi, ' + currentUser.name.split(' ')[0];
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


/* ----------------------------------------------------------
   SECTION 7: LOAD ACCOUNT FORM WITH CURRENT DATA
   ---------------------------------------------------------- */

function prefillAccountForm() {
  if (currentUser) {
    document.getElementById('acc-name').value  = currentUser.name  || '';
    document.getElementById('acc-email').value = currentUser.email || '';
    document.getElementById('acc-phone').value = currentUser.phone || '';
  }
}


/* ----------------------------------------------------------
   RUN
   ---------------------------------------------------------- */
window.addEventListener('DOMContentLoaded', function() {
  initCustomerDashboard();
  prefillAccountForm();
});

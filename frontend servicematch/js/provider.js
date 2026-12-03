/* ============================================================
   ServiceMatch – Provider Dashboard Logic
   File: js/provider.js
   Owner: Engine 3 (Shrusti) – Interface & Access
   ============================================================ */

'use strict';

let currentUser     = null;
let providerProfile = null;
let allRequests     = [];
let currentFilter   = 'all';
let availabilitySlots = [];

/* ----------------------------------------------------------
   SECTION 1: PAGE INITIALISATION
   Enforces provider role, loads profile and incoming requests.
   ---------------------------------------------------------- */

function initProviderDashboard() {
  // FR3: only provider role can access this page
  requireRole('provider');

  currentUser = getSessionUser();

  // Populate header and navbar
  document.getElementById('dash-welcome').textContent = 'Welcome, ' + currentUser.name + '!';
  document.getElementById('nav-user-name').textContent = 'Hi, ' + currentUser.name.split(' ')[0];

  setupTabs();

  // Attach profile form listener
  document.getElementById('form-prov-profile').addEventListener('submit', handleProfileSubmit);

  // Load provider profile and incoming requests
  loadProviderProfile();
  loadProviderRequests();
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
      const targetPanel = document.getElementById('tab-' + target);
      if (targetPanel) targetPanel.classList.add('active');
    });
  });
}

/* ----------------------------------------------------------
   SECTION 3: INCOMING REQUESTS (FR20, FR21)
   ---------------------------------------------------------- */

async function loadProviderRequests() {
  const container = document.getElementById('prov-requests-container');

  if (!currentUser || !currentUser.providerId) {
    container.innerHTML =
      '<div class="empty-state"><p>Provider ID not found for this account.</p></div>';
    return;
  }

  try {
    allRequests = await getProviderRequests(currentUser.providerId);
    updateStats();
    renderProviderRequests();
  } catch (err) {
    container.innerHTML =
      '<div class="empty-state"><p>Could not load requests: ' + err.message + '</p></div>';
  }
}

function updateStats() {
  document.getElementById('stat-incoming').textContent = allRequests.length;
  document.getElementById('stat-prov-accepted').textContent =
    allRequests.filter(function(r) { return r.status === 'accepted'; }).length;
  document.getElementById('stat-prov-completed').textContent =
    allRequests.filter(function(r) { return r.status === 'completed'; }).length;
}

function filterProviderRequests(status) {
  currentFilter = status;

  // Highlight active filter button
  const filterButtons = document.querySelectorAll('#tab-prov-requests [onclick^="filterProviderRequests"]');
  filterButtons.forEach(function(btn) {
    const isMatch = btn.getAttribute('onclick').includes("'" + status + "'");
    btn.classList.toggle('btn-primary', isMatch);
    btn.classList.toggle('btn-secondary', !isMatch);
  });

  renderProviderRequests();
}

function statusBadgeInfo(status) {
  const map = {
    pending:   { text: 'Pending',   cls: 'status-pending'   },
    accepted:  { text: 'Accepted',  cls: 'status-accepted'  },
    completed: { text: 'Completed', cls: 'status-completed' },
    rejected:  { text: 'Rejected',  cls: 'status-rejected'  }
  };
  return map[status] || { text: status, cls: '' };
}

function renderProviderRequests() {
  const container = document.getElementById('prov-requests-container');

  const filtered = currentFilter === 'all'
    ? allRequests
    : allRequests.filter(function(r) { return r.status === currentFilter; });

  if (filtered.length === 0) {
    container.innerHTML =
      '<div class="empty-state">' +
      '<p>No ' + (currentFilter === 'all' ? '' : currentFilter + ' ') + 'service requests found.</p>' +
      '</div>';
    return;
  }

  container.innerHTML = filtered.map(function(req) {
    const badge = statusBadgeInfo(req.status);
    let actionsHtml = '';

    if (req.status === 'pending') {
      actionsHtml =
        '<button class="btn btn-success btn-sm" onclick="handleRequestAction(' + req.id + ', \'accepted\')">Accept</button>' +
        '<button class="btn btn-danger btn-sm" onclick="handleRequestAction(' + req.id + ', \'rejected\')">Reject</button>';
    } else if (req.status === 'accepted') {
      actionsHtml =
        '<button class="btn btn-primary btn-sm" onclick="handleRequestAction(' + req.id + ', \'completed\')">Mark Completed</button>';
    } else if (req.status === 'completed') {
      actionsHtml = '<span class="text-muted">Service completed</span>';
    } else if (req.status === 'rejected') {
      actionsHtml = '<span class="text-muted">Request rejected</span>';
    }

    return `
      <div class="request-card status-${req.status}" id="prov-req-${req.id}">
        <div class="request-card-header">
          <div>
            <div class="request-card-title">${req.service}</div>
            <div class="request-card-sub">Customer: <strong>${req.customerName}</strong></div>
          </div>
          <span class="status-badge ${badge.cls}">${badge.text}</span>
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
          ${actionsHtml}
        </div>
      </div>`;
  }).join('');
}

async function handleRequestAction(requestId, newStatus) {
  try {
    await updateRequestStatus(requestId, newStatus);
    await loadProviderRequests();
  } catch (err) {
    alert(err.message || 'Could not update request status.');
  }
}

/* ----------------------------------------------------------
   SECTION 4: PROVIDER PROFILE (FR7, FR27)
   ---------------------------------------------------------- */

async function loadProviderProfile() {
  if (!currentUser || !currentUser.providerId) return;

  try {
    providerProfile = await getProviderById(currentUser.providerId);
    if (!providerProfile) return;

    document.getElementById('dash-business').textContent = providerProfile.businessName || '';
    const verBadge = document.getElementById('dash-verification');
    verBadge.textContent = providerProfile.verificationStatus.charAt(0).toUpperCase() +
                           providerProfile.verificationStatus.slice(1);
    verBadge.className   = 'status-badge status-' + providerProfile.verificationStatus;

    document.getElementById('stat-prov-rating').textContent =
      providerProfile.totalReviews > 0 ? providerProfile.rating + ' / 5' : 'New';

    // Fill profile form
    document.getElementById('prov-business-name').value = providerProfile.businessName || '';
    document.getElementById('prov-experience').value    = providerProfile.experience ?? '';
    document.getElementById('prov-price').value         = providerProfile.startingPrice ?? '';
    document.getElementById('prov-location').value      = providerProfile.location || '';
    document.getElementById('prov-description').value   = providerProfile.description || '';

    // Read-only fields (FR7: provider cannot edit verificationStatus or rating)
    document.getElementById('prov-verification').value = providerProfile.verificationStatus || 'pending';
    document.getElementById('prov-rating').value       =
      providerProfile.totalReviews > 0
        ? providerProfile.rating + ' / 5 (' + providerProfile.totalReviews + ' reviews)'
        : 'No reviews yet';

    // Build initial availability list from persisted availableSlots or dates + times
    if (Array.isArray(providerProfile.availableSlots)) {
      availabilitySlots = providerProfile.availableSlots.map(function(slot) {
        return { date: slot.date, time: slot.time };
      });
    } else {
      availabilitySlots = [];
      (providerProfile.availableDates || []).forEach(function(date) {
        (providerProfile.availableTimes || []).forEach(function(time) {
          availabilitySlots.push({ date: date, time: time });
        });
      });
    }
    renderAvailabilityList();
  } catch (err) {
    console.error('Could not load provider profile:', err);
  }
}

async function handleProfileSubmit(event) {
  event.preventDefault();

  const businessName  = document.getElementById('prov-business-name').value.trim();
  const experience    = Number(document.getElementById('prov-experience').value);
  const startingPrice = Number(document.getElementById('prov-price').value);
  const location      = document.getElementById('prov-location').value.trim();
  const description   = document.getElementById('prov-description').value.trim();

  if (!businessName || !location || !description) {
    alert('Please fill in all required profile fields.');
    return;
  }
  if (!Number.isFinite(experience) || experience < 0) {
    alert('Experience must be 0 or greater.');
    return;
  }
  // FR27: reject negative prices
  if (!Number.isFinite(startingPrice) || startingPrice < 0) {
    alert('Starting price cannot be negative (FR27).');
    return;
  }

  const btn = event.target.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Saving…';

  try {
    providerProfile = await updateProviderProfile(currentUser.providerId, {
      businessName,
      experience,
      startingPrice,
      location,
      description
    });
    document.getElementById('dash-business').textContent = providerProfile.businessName || '';
    alert('Profile updated successfully!');
  } catch (err) {
    alert('Could not update profile: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Save Profile Changes';
  }
}

/* ----------------------------------------------------------
   SECTION 5: AVAILABILITY MANAGEMENT (FR8)
   ---------------------------------------------------------- */

function renderAvailabilityList() {
  const listEl = document.getElementById('avail-list');

  if (availabilitySlots.length === 0) {
    listEl.innerHTML = '<li style="color:#888;font-style:italic;">No availability slots added yet.</li>';
    return;
  }

  listEl.innerHTML = availabilitySlots.map(function(slot, index) {
    return (
      '<li>' +
      '<span>📅 ' + slot.date + ' — 🕐 ' + slot.time + '</span>' +
      '<button type="button" title="Remove slot" onclick="removeAvailability(' + index + ')">&times;</button>' +
      '</li>'
    );
  }).join('');
}

async function addAvailability() {
  const date = document.getElementById('avail-date').value;
  const time = document.getElementById('avail-time').value;

  if (!date) {
    alert('Please select a date first.');
    return;
  }

  const exists = availabilitySlots.some(function(s) {
    return s.date === date && s.time === time;
  });
  if (exists) {
    alert('This date and time slot is already in your availability list.');
    return;
  }

  const nextSlots = availabilitySlots.concat([{ date: date, time: time }]);
  try {
    providerProfile = await updateProviderAvailability(currentUser.providerId, nextSlots);
    availabilitySlots = nextSlots;
    renderAvailabilityList();
    document.getElementById('avail-date').value = '';
  } catch (err) {
    alert('Could not save availability slot: ' + err.message);
  }
}

async function removeAvailability(index) {
  const nextSlots = availabilitySlots.filter(function(_, idx) { return idx !== index; });
  try {
    providerProfile = await updateProviderAvailability(currentUser.providerId, nextSlots);
    availabilitySlots = nextSlots;
    renderAvailabilityList();
  } catch (err) {
    alert('Could not remove availability slot: ' + err.message);
  }
}

/* ----------------------------------------------------------
   RUN ON PAGE LOAD
   ---------------------------------------------------------- */
window.addEventListener('DOMContentLoaded', initProviderDashboard);

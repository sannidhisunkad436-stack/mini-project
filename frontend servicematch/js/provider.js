/* ============================================================
   ServiceMatch – Provider Dashboard Logic
   File: js/provider.js
   ============================================================ */

'use strict';

let currentUser       = null;
let providerProfile   = null;
let allRequests       = [];
let providerServices  = [];
let activeCategories  = [];
let currentFilter     = 'all';
let availabilitySlots = [];

/* ----------------------------------------------------------
   PAGE INITIALISATION
   ---------------------------------------------------------- */
async function initProviderDashboard() {
  try {
    requireRole('provider');
  } catch (_) {
    return;
  }

  currentUser = getSessionUser();
  updateHeaderUser();
  setupTabs();

  const logoutBtn = document.getElementById('prov-logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);

  document.getElementById('form-prov-profile').addEventListener('submit', handleProfileSubmit);
  document.getElementById('form-prov-service').addEventListener('submit', handleServiceSubmit);
  document.getElementById('svc-cancel-btn').addEventListener('click', resetServiceForm);
  document.getElementById('add-avail-btn').addEventListener('click', addAvailability);

  document.getElementById('prov-filter-bar').addEventListener('click', function(e) {
    const btn = e.target.closest('button[data-filter]');
    if (btn) filterProviderRequests(btn.dataset.filter);
  });

  document.getElementById('prov-requests-container').addEventListener('click', handleRequestCardAction);
  document.getElementById('prov-services-table').addEventListener('click', handleServiceTableAction);
  document.getElementById('avail-list').addEventListener('click', handleAvailListClick);

  try {
    const freshUser = await getCurrentUser();
    if (freshUser) {
      currentUser = Object.assign({}, currentUser, freshUser);
      saveSessionUser(currentUser);
      updateHeaderUser();
    }
  } catch (err) {
    console.warn('Could not refresh provider session:', err);
  }

  await Promise.all([
    loadCategoriesForServices(),
    loadProviderProfile(),
    loadProviderServices(),
    loadProviderRequests()
  ]);
}

function updateHeaderUser() {
  if (!currentUser) return;
  const firstName = (currentUser.name || 'Provider').trim().split(' ')[0];
  document.getElementById('dash-welcome').textContent = 'Welcome, ' + currentUser.name + '!';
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
      const targetPanel = document.getElementById('tab-' + target);
      if (targetPanel) targetPanel.classList.add('active');
    });
  });
}

/* ----------------------------------------------------------
   INCOMING REQUESTS (FR20, FR21)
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
      '<div class="empty-state"><p>Could not load requests: ' + escapeHtml(err.message) + '</p></div>';
  }
}

function updateStats() {
  document.getElementById('stat-incoming').textContent = allRequests.length;
  document.getElementById('stat-prov-accepted').textContent =
    allRequests.filter(r => r.status === 'accepted').length;
  document.getElementById('stat-prov-completed').textContent =
    allRequests.filter(r => r.status === 'completed').length;
}

function filterProviderRequests(status) {
  currentFilter = status;
  const filterButtons = document.querySelectorAll('#prov-filter-bar button[data-filter]');
  filterButtons.forEach(function(btn) {
    const isMatch = btn.dataset.filter === status;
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
    rejected:  { text: 'Rejected',  cls: 'status-rejected'  },
    cancelled: { text: 'Cancelled', cls: 'status-rejected'  }
  };
  return map[status] || { text: status, cls: '' };
}

function renderProviderRequests() {
  const container = document.getElementById('prov-requests-container');

  const filtered = currentFilter === 'all'
    ? allRequests
    : allRequests.filter(r => r.status === currentFilter);

  if (filtered.length === 0) {
    container.innerHTML =
      '<div class="empty-state">' +
      '<p>No ' + (currentFilter === 'all' ? '' : escapeHtml(currentFilter) + ' ') + 'service requests found.</p>' +
      '</div>';
    return;
  }

  container.innerHTML = filtered.map(function(req) {
    const badge = statusBadgeInfo(req.status);
    let actionsHtml = '';

    if (req.status === 'pending') {
      actionsHtml =
        `<button type="button" class="btn btn-success btn-sm" data-action="status" data-request-id="${Number(req.id)}" data-status="accepted">Accept</button>` +
        `<button type="button" class="btn btn-danger btn-sm" data-action="status" data-request-id="${Number(req.id)}" data-status="rejected">Reject</button>`;
    } else if (req.status === 'accepted') {
      actionsHtml =
        `<button type="button" class="btn btn-primary btn-sm" data-action="status" data-request-id="${Number(req.id)}" data-status="completed">Mark Completed</button>`;
    } else if (req.status === 'completed') {
      actionsHtml = '<span class="text-muted">Service completed</span>';
    } else if (req.status === 'rejected') {
      actionsHtml = '<span class="text-muted">Request rejected</span>';
    } else if (req.status === 'cancelled') {
      actionsHtml = '<span class="text-muted">Cancelled by customer</span>';
    }

    return `
      <div class="request-card status-${escapeHtml(req.status)}" id="prov-req-${Number(req.id)}">
        <div class="request-card-header">
          <div>
            <div class="request-card-title">${escapeHtml(req.service)}</div>
            <div class="request-card-sub">Customer: <strong>${escapeHtml(req.customerName)}</strong></div>
          </div>
          <span class="status-badge ${escapeHtml(badge.cls)}">${escapeHtml(badge.text)}</span>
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
          ${actionsHtml}
        </div>
      </div>`;
  }).join('');
}

async function handleRequestCardAction(e) {
  const btn = e.target.closest('button[data-action="status"]');
  if (!btn) return;
  const requestId = Number(btn.dataset.requestId);
  const newStatus = btn.dataset.status;

  try {
    await updateRequestStatus(requestId, newStatus);
    await loadProviderRequests();
  } catch (err) {
    alert(err.message || 'Could not update request status.');
  }
}

/* ----------------------------------------------------------
   PROVIDER PROFILE (FR7, FR27)
   ---------------------------------------------------------- */
async function loadProviderProfile() {
  if (!currentUser || !currentUser.providerId) return;

  try {
    providerProfile = await getProviderById(currentUser.providerId);
    if (!providerProfile) return;

    document.getElementById('dash-business').textContent = providerProfile.businessName || '';
    const verStatus = providerProfile.verificationStatus || 'pending';
    const verBadge = document.getElementById('dash-verification');
    verBadge.textContent = verStatus.charAt(0).toUpperCase() + verStatus.slice(1);
    verBadge.className   = 'status-badge status-' + verStatus;

    document.getElementById('stat-prov-rating').textContent =
      providerProfile.totalReviews > 0 ? providerProfile.rating + ' / 5' : 'New';

    document.getElementById('prov-business-name').value = providerProfile.businessName || '';
    document.getElementById('prov-experience').value    = providerProfile.experience ?? '';
    document.getElementById('prov-price').value         = providerProfile.startingPrice ?? '';
    document.getElementById('prov-location').value      = providerProfile.location || '';
    document.getElementById('prov-description').value   = providerProfile.description || '';

    document.getElementById('prov-verification').value = verStatus;
    document.getElementById('prov-rating').value       =
      providerProfile.totalReviews > 0
        ? providerProfile.rating + ' / 5 (' + providerProfile.totalReviews + ' reviews)'
        : 'No reviews yet';

    if (Array.isArray(providerProfile.availableSlots)) {
      availabilitySlots = providerProfile.availableSlots.map(slot => ({
        date: slot.date,
        time: slot.time
      }));
    } else {
      availabilitySlots = [];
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
    await loadProviderServices();
    alert('Profile updated successfully!');
  } catch (err) {
    alert('Could not update profile: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Save Profile Changes';
  }
}

/* ----------------------------------------------------------
   MY SERVICES MANAGEMENT
   ---------------------------------------------------------- */
async function loadCategoriesForServices() {
  const select = document.getElementById('svc-category');
  if (!select) return;
  try {
    activeCategories = await getActiveCategories();
    select.innerHTML = '';
    const defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = 'Select Category';
    select.appendChild(defaultOpt);

    activeCategories.forEach(function(cat) {
      const opt = document.createElement('option');
      opt.value = String(cat.id);
      opt.textContent = cat.name;
      select.appendChild(opt);
    });
  } catch (err) {
    console.warn('Could not load categories for services:', err);
  }
}

async function loadProviderServices() {
  if (!currentUser || !currentUser.providerId) return;
  try {
    providerServices = await getProviderServices(currentUser.providerId);
    renderProviderServices();
  } catch (err) {
    console.error('Could not load services:', err);
  }
}

function renderProviderServices() {
  const tbody = document.querySelector('#prov-services-table tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  if (!Array.isArray(providerServices) || providerServices.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.textContent = 'No services configured yet. Add a service above.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  providerServices.forEach(function(s) {
    const tr = document.createElement('tr');

    const nameTd = document.createElement('td');
    nameTd.textContent = s.serviceName;
    tr.appendChild(nameTd);

    const catTd = document.createElement('td');
    catTd.textContent = s.categoryName;
    tr.appendChild(catTd);

    const priceTd = document.createElement('td');
    priceTd.textContent = '₹' + s.price;
    tr.appendChild(priceTd);

    const descTd = document.createElement('td');
    descTd.textContent = s.description || '—';
    tr.appendChild(descTd);

    const actTd = document.createElement('td');
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-secondary btn-sm';
    editBtn.textContent = 'Edit';
    editBtn.dataset.action = 'edit-service';
    editBtn.dataset.serviceId = String(s.id);
    actTd.appendChild(editBtn);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger btn-sm';
    delBtn.textContent = 'Delete';
    delBtn.dataset.action = 'delete-service';
    delBtn.dataset.serviceId = String(s.id);
    actTd.appendChild(delBtn);

    tr.appendChild(actTd);
    tbody.appendChild(tr);
  });
}

function startEditService(serviceId) {
  const svc = providerServices.find(s => Number(s.id) === Number(serviceId));
  if (!svc) return;
  document.getElementById('svc-edit-id').value = String(svc.id);
  document.getElementById('svc-category').value = String(svc.categoryId);
  document.getElementById('svc-name').value = svc.serviceName || '';
  document.getElementById('svc-price').value = svc.price ?? 0;
  document.getElementById('svc-desc').value = svc.description || '';
  document.getElementById('svc-form-title').textContent = 'Edit Service';
  document.getElementById('svc-submit-btn').textContent = 'Save Service';
  document.getElementById('svc-cancel-btn').classList.remove('hidden');
}

function resetServiceForm() {
  document.getElementById('svc-edit-id').value = '';
  document.getElementById('form-prov-service').reset();
  document.getElementById('svc-form-title').textContent = 'Add Service';
  document.getElementById('svc-submit-btn').textContent = 'Add Service';
  document.getElementById('svc-cancel-btn').classList.add('hidden');
}

async function handleServiceSubmit(event) {
  event.preventDefault();
  const editId      = document.getElementById('svc-edit-id').value.trim();
  const categoryId  = Number(document.getElementById('svc-category').value);
  const serviceName = document.getElementById('svc-name').value.trim();
  const price       = Number(document.getElementById('svc-price').value);
  const description = document.getElementById('svc-desc').value.trim();

  if (!categoryId || !serviceName) {
    alert('Please select a category and enter a service name.');
    return;
  }
  if (!Number.isFinite(price) || price < 0) {
    alert('Price must be 0 or greater.');
    return;
  }

  try {
    if (editId) {
      await updateProviderService(Number(editId), { categoryId, serviceName, price, description });
    } else {
      await addProviderService(currentUser.providerId, { categoryId, serviceName, price, description });
    }
    resetServiceForm();
    await Promise.all([loadProviderServices(), loadProviderProfile()]);
  } catch (err) {
    alert('Could not save service: ' + err.message);
  }
}

async function handleServiceTableAction(e) {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const serviceId = Number(btn.dataset.serviceId);
  if (btn.dataset.action === 'edit-service') {
    startEditService(serviceId);
  } else if (btn.dataset.action === 'delete-service') {
    if (!confirm('Delete this service?')) return;
    try {
      await deleteProviderService(serviceId);
      await Promise.all([loadProviderServices(), loadProviderProfile()]);
    } catch (err) {
      alert('Could not delete service: ' + err.message);
    }
  }
}

/* ----------------------------------------------------------
   AVAILABILITY MANAGEMENT (FR8)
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
      '<span>📅 ' + escapeHtml(slot.date) + ' — 🕐 ' + escapeHtml(slot.time) + '</span>' +
      '<button type="button" title="Remove slot" data-action="remove-avail" data-index="' + index + '">&times;</button>' +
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

  const exists = availabilitySlots.some(s => s.date === date && s.time === time);
  if (exists) {
    alert('This date and time slot is already in your availability list.');
    return;
  }

  const nextSlots = availabilitySlots.concat([{ date, time }]);
  try {
    providerProfile = await updateProviderAvailability(currentUser.providerId, nextSlots);
    availabilitySlots = nextSlots;
    renderAvailabilityList();
    document.getElementById('avail-date').value = '';
  } catch (err) {
    alert('Could not save availability slot: ' + err.message);
  }
}

async function handleAvailListClick(e) {
  const btn = e.target.closest('button[data-action="remove-avail"]');
  if (!btn) return;
  const index = Number(btn.dataset.index);
  const nextSlots = availabilitySlots.filter((_, idx) => idx !== index);
  try {
    providerProfile = await updateProviderAvailability(currentUser.providerId, nextSlots);
    availabilitySlots = nextSlots;
    renderAvailabilityList();
  } catch (err) {
    alert('Could not remove availability slot: ' + err.message);
  }
}

window.addEventListener('DOMContentLoaded', initProviderDashboard);

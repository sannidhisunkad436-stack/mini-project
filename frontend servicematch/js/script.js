/* ============================================================
   ServiceMatch – Main Page Logic
   File: js/script.js
   ============================================================ */

'use strict';

// Search form
const keywordInput      = document.getElementById('keyword');
const categorySelect    = document.getElementById('category');
const locationInput     = document.getElementById('location');
const budgetInput       = document.getElementById('budget');
const dateInput         = document.getElementById('requiredDate');
const timeSelect        = document.getElementById('preferredTime');
const searchBtn         = document.getElementById('searchBtn');
const categoryDisplay   = document.getElementById('selected-category-display');

// Results
const resultsSection    = document.getElementById('results-section');
const resultsContainer  = document.getElementById('results-container');
const noResultsMsg      = document.getElementById('no-results-message');
const resultsCount      = document.getElementById('results-count');

// Provider details modal
const detailsOverlay    = document.getElementById('details-overlay');
const detailsContent    = document.getElementById('details-content');
const closeDetailsBtn   = document.getElementById('close-details-btn');
const closeDetailsX     = document.getElementById('close-details-x');

// Auth overlay
const authOverlay       = document.getElementById('auth-overlay');
const closeAuthBtn      = document.getElementById('close-auth-btn');

// Navbar
const navLoginBtn       = document.getElementById('nav-login-btn');
const navDashboardBtn   = document.getElementById('nav-dashboard-btn');
const navUserName       = document.getElementById('nav-user-name');
const navLogoutBtn      = document.getElementById('nav-logout-btn');

// Role tabs
const roleTabs = document.querySelectorAll('.role-tab');

// All five auth panels
const allPanels = [
  document.getElementById('panel-customer-login'),
  document.getElementById('panel-customer-register'),
  document.getElementById('panel-provider-login'),
  document.getElementById('panel-provider-register'),
  document.getElementById('panel-admin-login')
];

/* ----------------------------------------------------------
   LOCALSTORAGE — SEARCH FIELD PERSISTENCE (UI preference)
   ---------------------------------------------------------- */
function saveSearchState() {
  localStorage.setItem('sm_keyword',  keywordInput.value);
  localStorage.setItem('sm_category', categorySelect.value);
  localStorage.setItem('sm_location', locationInput.value);
  localStorage.setItem('sm_budget',   budgetInput.value);
  localStorage.setItem('sm_date',     dateInput.value);
  localStorage.setItem('sm_time',     timeSelect.value);
}

function loadSearchState() {
  keywordInput.value     = localStorage.getItem('sm_keyword')   || '';
  categorySelect.value   = localStorage.getItem('sm_category')  || '';
  locationInput.value    = localStorage.getItem('sm_location')  || '';
  budgetInput.value      = localStorage.getItem('sm_budget')    || '';
  dateInput.value        = localStorage.getItem('sm_date')      || '';
  timeSelect.value       = localStorage.getItem('sm_time')      || '';
  updateCategoryDisplay();
}

function updateCategoryDisplay() {
  categoryDisplay.textContent = categorySelect.value
    ? 'Selected: ' + categorySelect.value
    : '';
}

/* ----------------------------------------------------------
   NAVBAR STATE
   ---------------------------------------------------------- */
function updateNavbar() {
  const user = getSessionUser();
  if (user && user.token) {
    const firstName = (user.name || 'User').trim().split(' ')[0];
    navLoginBtn.classList.add('hidden');
    navUserName.textContent = 'Hi, ' + firstName;
    navUserName.classList.remove('hidden');
    navDashboardBtn.classList.remove('hidden');
    navDashboardBtn.href = getDashboardUrl(user.role);
    navLogoutBtn.classList.remove('hidden');
  } else {
    navLoginBtn.classList.remove('hidden');
    navUserName.classList.add('hidden');
    navDashboardBtn.classList.add('hidden');
    navLogoutBtn.classList.add('hidden');
  }
}

/* ----------------------------------------------------------
   SEARCH FORM VALIDATION
   ---------------------------------------------------------- */
function validateSearchForm() {
  if (!categorySelect.value) {
    alert('Please select a service category.');
    return false;
  }
  if (!locationInput.value.trim()) {
    alert('Please enter a location.');
    return false;
  }
  const bud = Number(budgetInput.value);
  if (!budgetInput.value || !Number.isFinite(bud) || bud <= 0) {
    alert('Please enter a valid budget greater than zero (₹).');
    return false;
  }
  return true;
}

/* ----------------------------------------------------------
   DISPLAY SEARCH RESULTS WITH SCORE BREAKDOWN (FR16)
   ---------------------------------------------------------- */
function buildScoreBreakdown(rankingScore) {
  if (!rankingScore || !Array.isArray(rankingScore.breakdown)) return '';

  const rows = rankingScore.breakdown.map(function(item) {
    return `
      <div class="score-row">
        <span class="score-row-label">${escapeHtml(item.label)}</span>
        <span class="score-row-calc">${Number(item.score)} &times; ${escapeHtml(item.weight)} = <strong>${Number(item.contribution).toFixed(1)}</strong></span>
      </div>`;
  }).join('');

  return `
    <div class="score-breakdown">
      <div class="score-total-row">
        <span class="score-badge">Score: ${Number(rankingScore.total).toFixed(1)}&nbsp;/&nbsp;100</span>
        <button type="button" class="score-toggle-btn" data-action="toggle-score">
          Show Breakdown ▾
        </button>
      </div>
      <div class="score-details hidden">
        <p class="score-engine-note">📊 ${escapeHtml(rankingScore.note || '')}</p>
        ${rows}
        <p class="score-formula-note">Formula: S = 0.30M + 0.25R + 0.15E + 0.15L + 0.10P + 0.05A</p>
      </div>
    </div>`;
}

function toggleScoreDetails(btn) {
  const details = btn.closest('.score-breakdown').querySelector('.score-details');
  const isHidden = details.classList.contains('hidden');
  details.classList.toggle('hidden');
  btn.textContent = isHidden ? 'Hide Breakdown ▴' : 'Show Breakdown ▾';
}

function formatProviderCategories(provider) {
  return Array.isArray(provider.categories) && provider.categories.length > 0
    ? provider.categories.join(', ')
    : (provider.category || '');
}

function buildProviderCard(provider) {
  const rating = Number(provider.rating) || 0;
  const totalReviews = Number(provider.totalReviews) || 0;
  const fullStars = Math.max(0, Math.min(5, Math.floor(rating)));
  const hasHalf = rating % 1 >= 0.5 && fullStars < 5;
  const emptyStars = Math.max(0, 5 - fullStars - (hasHalf ? 1 : 0));
  const stars = '★'.repeat(fullStars) + (hasHalf ? '½' : '') + '☆'.repeat(emptyStars);

  const reviewText = totalReviews > 0
    ? `${rating}/5 (${totalReviews} reviews)`
    : 'New Provider';

  const categoriesLabel = formatProviderCategories(provider);
  const canCustomerAct = isLoggedIn() && getSessionRole() === 'customer';

  return `
    <div class="provider-card" id="pcard-${Number(provider.id)}">
      <div class="provider-card-header">
        <div>
          <h3 class="provider-name">${escapeHtml(provider.name)}</h3>
          <p class="provider-business">${escapeHtml(provider.businessName)}</p>
        </div>
        <span class="category-tag">${escapeHtml(categoriesLabel)}</span>
      </div>

      <div class="provider-card-body">
        <p><span class="info-label">📍 Location:</span> ${escapeHtml(provider.location || 'Not specified')}</p>
        <p><span class="info-label">🕐 Experience:</span> ${escapeHtml(provider.experienceLabel || '0 Years')}</p>
        <p><span class="info-label">💰 Starting Price:</span> ₹${Number(provider.startingPrice) || 0}</p>
        <p><span class="info-label">⭐ Rating:</span>
          <span class="stars" title="${escapeHtml(reviewText)}">${stars}</span>
          <span class="review-count">${escapeHtml(reviewText)}</span>
        </p>
        <p class="provider-desc">${escapeHtml(provider.description || 'No description provided yet.')}</p>
      </div>

      ${buildScoreBreakdown(provider.rankingScore)}

      <div class="provider-card-footer">
        <button type="button" class="btn btn-primary" data-action="view-details" data-provider-id="${Number(provider.id)}">
          View Full Details
        </button>
        ${canCustomerAct
          ? `<button type="button" class="btn btn-secondary" data-action="send-request" data-provider-id="${Number(provider.id)}">
               Send Request
             </button>
             <button type="button" class="btn btn-danger" data-action="report-provider" data-provider-id="${Number(provider.id)}">
               🚩 Report Provider
             </button>`
          : ''}
      </div>
    </div>`;
}

let lastSearchResults = [];

async function runSearch() {
  if (!validateSearchForm()) return;

  searchBtn.textContent = 'Searching…';
  searchBtn.disabled    = true;

  const filters = {
    keyword:  keywordInput.value.trim(),
    category: categorySelect.value,
    location: locationInput.value.trim(),
    budget:   budgetInput.value,
    date:     dateInput.value,
    time:     timeSelect.value
  };

  try {
    const results = await searchProviders(filters);
    lastSearchResults = Array.isArray(results) ? results : [];
    displayResults(lastSearchResults, filters);
  } catch (err) {
    alert('Search failed: ' + err.message);
  } finally {
    searchBtn.textContent = 'Search Providers';
    searchBtn.disabled    = false;
  }
}

function displayResults(list, filters) {
  resultsSection.classList.remove('hidden');
  resultsSection.scrollIntoView({ behavior: 'smooth' });

  const noResultsFilters = document.getElementById('no-results-filters');

  if (list.length === 0) {
    resultsContainer.innerHTML = '';
    noResultsMsg.classList.remove('hidden');
    resultsCount.textContent = '';

    if (noResultsFilters && filters) {
      const summaryParts = [
        'Keyword: ' + (filters.keyword || 'Any'),
        'Category: ' + (filters.category || 'Any'),
        'Location: ' + (filters.location || 'Any'),
        'Max Budget: ₹' + (filters.budget || 'Any'),
        'Date: ' + (filters.date || 'Any'),
        'Time: ' + (filters.time || 'Any')
      ];
      noResultsFilters.textContent = 'Filters used — ' + summaryParts.join(' | ');
    }
  } else {
    noResultsMsg.classList.add('hidden');
    if (noResultsFilters) {
      noResultsFilters.textContent = '';
    }
    resultsCount.textContent = list.length + ' provider' + (list.length > 1 ? 's' : '') + ' found';
    resultsContainer.innerHTML = list.map(buildProviderCard).join('');
  }
}

/* ----------------------------------------------------------
   PROVIDER DETAILS MODAL
   ---------------------------------------------------------- */
async function showProviderDetails(providerId) {
  const provider = lastSearchResults.find(function(p) { return Number(p.id) === Number(providerId); });
  if (!provider) return;

  const categoriesLabel = formatProviderCategories(provider);
  const serviceAreas = Array.isArray(provider.serviceArea) && provider.serviceArea.length > 0
    ? provider.serviceArea.join(', ')
    : (provider.location || 'Not specified');
  const availDates = Array.isArray(provider.availableDates) && provider.availableDates.length > 0
    ? provider.availableDates.join('  •  ')
    : 'Not specified';
  const availTimes = Array.isArray(provider.availableTimes) && provider.availableTimes.length > 0
    ? provider.availableTimes.join('  •  ')
    : 'Not specified';
  const verStatus = provider.verificationStatus || 'pending';
  const verLabel = verStatus.charAt(0).toUpperCase() + verStatus.slice(1);

  let servicesHtml = '';
  let reviewsHtml = '';
  try {
    const [services, reviews] = await Promise.all([
      getProviderServices(provider.id).catch(() => []),
      getProviderReviews(provider.id).catch(() => [])
    ]);

    if (Array.isArray(services) && services.length > 0) {
      servicesHtml = `
        <div class="modal-description">
          <strong>Services Offered:</strong>
          <ul style="margin-top:6px;padding-left:18px;">
            ${services.map(s => `<li>${escapeHtml(s.serviceName)} (${escapeHtml(s.categoryName)}) — ₹${Number(s.price) || 0}</li>`).join('')}
          </ul>
        </div>`;
    }

    if (Array.isArray(reviews) && reviews.length > 0) {
      reviewsHtml = `
        <div class="modal-description">
          <strong>Recent Customer Reviews:</strong>
          <ul style="margin-top:6px;padding-left:18px;">
            ${reviews.slice(0, 5).map(r => `<li><strong>${escapeHtml(r.customerName)}</strong> (${Number(r.rating)}/5): ${escapeHtml(r.comment || 'No comment')}</li>`).join('')}
          </ul>
        </div>`;
    }
  } catch (_) {}

  detailsContent.innerHTML = `
    <div class="modal-provider-header">
      <div>
        <h2>${escapeHtml(provider.name)}</h2>
        <p class="modal-business">${escapeHtml(provider.businessName)}</p>
      </div>
      <span class="category-tag">${escapeHtml(categoriesLabel)}</span>
    </div>

    <div class="modal-details-grid">
      <p><strong>Location:</strong> ${escapeHtml(provider.location || 'Not specified')}</p>
      <p><strong>Service Area:</strong> ${escapeHtml(serviceAreas)}</p>
      <p><strong>Experience:</strong> ${escapeHtml(provider.experienceLabel || '0 Years')}</p>
      <p><strong>Starting Price:</strong> ₹${Number(provider.startingPrice) || 0}</p>
      <p><strong>Rating:</strong> ${Number(provider.rating) || 0}/5 (${Number(provider.totalReviews) || 0} reviews)</p>
      <p><strong>Verification:</strong>
        <span class="status-badge status-${escapeHtml(verStatus)}">
          ${escapeHtml(verLabel)}
        </span>
      </p>
    </div>

    <div class="modal-description">
      <strong>About:</strong>
      <p>${escapeHtml(provider.description || 'No description provided yet.')}</p>
    </div>

    ${servicesHtml}

    <div class="modal-availability">
      <strong>Available Dates:</strong>
      <p>${escapeHtml(availDates)}</p>
      <strong>Available Times:</strong>
      <p>${escapeHtml(availTimes)}</p>
    </div>

    ${reviewsHtml}

    ${provider.rankingScore ? buildScoreBreakdown(provider.rankingScore) : ''}

    ${isLoggedIn() && getSessionRole() === 'customer'
      ? `<button type="button" class="btn btn-primary" style="width:100%;margin-top:16px;"
           data-action="modal-send-request" data-provider-id="${Number(provider.id)}">
           Send Service Request
         </button>`
      : `<p class="login-prompt">
           <a href="#" data-action="modal-customer-login">Log in as a customer</a>
           to send a service request.
         </p>`
    }`;

  detailsOverlay.classList.add('active');
}

function closeProviderDetails() {
  detailsOverlay.classList.remove('active');
}

function openRequestForm(providerId, providerName) {
  if (!isLoggedIn()) { showAuthOverlay('customer-login'); return; }
  if (getSessionRole() !== 'customer') {
    alert('Only customers can send service requests.');
    return;
  }
  localStorage.setItem('sm_request_provider_id',   String(providerId));
  localStorage.setItem('sm_request_provider_name', providerName || '');
  window.location.href = 'pages/customer-dashboard.html?tab=new-request';
}

/* ----------------------------------------------------------
   AUTH MODAL — LOGIN AND REGISTRATION
   ---------------------------------------------------------- */
function showAuthOverlay(panelName) {
  authOverlay.classList.add('active');
  switchAuthPanel(panelName || 'customer-login');
  setActiveTab('tab-' + (panelName || 'customer-login'));
}

function closeAuthOverlay() {
  authOverlay.classList.remove('active');
}

function switchAuthPanel(panelName) {
  allPanels.forEach(function(p) { p.classList.add('hidden'); });
  const target = document.getElementById('panel-' + panelName);
  if (target) target.classList.remove('hidden');
}

function setActiveTab(tabId) {
  roleTabs.forEach(function(t) { t.classList.remove('active'); });
  const tab = document.getElementById(tabId);
  if (tab) tab.classList.add('active');
}

/* ----------------------------------------------------------
   FORM VALIDATION & AUTH HANDLERS
   ---------------------------------------------------------- */
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function validatePhone(phone) {
  return /^\d{10}$/.test(phone.trim());
}
function validatePassword(pwd) {
  return pwd.length >= 6;
}

async function handleLoginSubmit(event, role) {
  event.preventDefault();
  const form  = event.target;
  const email = form.querySelector('input[type="email"]').value.trim();
  const pass  = form.querySelector('input[type="password"]').value;
  const btn   = form.querySelector('button[type="submit"]');
  const origText = btn.textContent;

  if (!validateEmail(email)) { alert('Please enter a valid email address.'); return; }
  if (!validatePassword(pass)) { alert('Password must be at least 6 characters.'); return; }

  btn.disabled    = true;
  btn.textContent = 'Logging in…';

  try {
    const user = await loginUser(email, pass, role);
    saveSessionUser(user);
    closeAuthOverlay();
    updateNavbar();
    window.location.href = getDashboardUrl(user.role);
  } catch (err) {
    alert(err.message || 'Login failed. Please try again.');
  } finally {
    btn.disabled    = false;
    btn.textContent = origText;
  }
}

async function handleRegisterSubmit(event, role) {
  event.preventDefault();
  const form  = event.target;
  const name  = form.querySelector('input[name="fullname"]').value.trim();
  const email = form.querySelector('input[type="email"]').value.trim();
  const phone = form.querySelector('input[name="phone"]').value.trim();
  const pass  = form.querySelector('input[name="password"]').value;
  const conf  = form.querySelector('input[name="confirmPassword"]').value;
  const btn   = form.querySelector('button[type="submit"]');
  const origText = btn.textContent;

  if (name.length < 2)      { alert('Please enter your full name.'); return; }
  if (!validateEmail(email)){ alert('Please enter a valid email address.'); return; }
  if (role === 'provider') {
    if (!validatePhone(phone)) { alert('Please enter a valid 10-digit phone number.'); return; }
  } else if (phone && !validatePhone(phone)) {
    alert('Phone number must be 10 digits.');
    return;
  }
  if (!validatePassword(pass)){ alert('Password must be at least 6 characters.'); return; }
  if (pass !== conf)          { alert('Passwords do not match.'); return; }

  let categories = [];
  if (role === 'provider') {
    const catChecks = form.querySelectorAll('input[name="providerCategory"]:checked');
    if (catChecks.length === 0) {
      alert('Please select at least one service category.');
      return;
    }
    categories = Array.from(catChecks).map(function(cb) { return cb.value; });
  }

  btn.disabled    = true;
  btn.textContent = 'Registering…';

  try {
    const payload = { name, email, phone, password: pass, role, categories };
    await registerUser(payload);
    form.reset();
    alert('Registration successful!\n\n' +
          (role === 'provider'
            ? 'Your profile is pending admin verification (FR9). You will be able to appear in search results once verified.'
            : 'You can now log in with your email and password.'));
    switchAuthPanel(role + '-login');
    setActiveTab('tab-' + role + '-login');
  } catch (err) {
    alert(err.message || 'Registration failed. Please try again.');
  } finally {
    btn.disabled    = false;
    btn.textContent = origText;
  }
}

async function reportProvider(providerId) {
  const currentUser = getSessionUser();
  if (!currentUser || !currentUser.token) {
    alert('Please log in as a customer to report a provider.');
    return;
  }

  const reason = prompt('Please enter the reason for reporting this provider:');
  if (!reason || !reason.trim()) {
    return;
  }

  try {
    await submitReport({
      type: 'provider',
      targetId: Number(providerId),
      reason: reason.trim()
    });
    alert('Provider reported successfully. The admin will review it.');
  } catch (err) {
    alert('Could not report provider: ' + err.message);
  }
}

/* ----------------------------------------------------------
   EVENT LISTENERS & DELEGATION
   ---------------------------------------------------------- */
categorySelect.addEventListener('change', function() {
  updateCategoryDisplay();
  saveSearchState();
});
keywordInput.addEventListener('input',  saveSearchState);
locationInput.addEventListener('input', saveSearchState);
budgetInput.addEventListener('input',   saveSearchState);
dateInput.addEventListener('change',    saveSearchState);
timeSelect.addEventListener('change',   saveSearchState);
searchBtn.addEventListener('click', runSearch);

// Delegated actions inside results container
resultsContainer.addEventListener('click', function(e) {
  const btn = e.target.closest('button');
  if (!btn) return;
  const action = btn.dataset.action;
  const pid = Number(btn.dataset.providerId);
  if (action === 'toggle-score') {
    toggleScoreDetails(btn);
  } else if (action === 'view-details') {
    showProviderDetails(pid);
  } else if (action === 'send-request') {
    const prov = lastSearchResults.find(p => Number(p.id) === pid);
    openRequestForm(pid, prov ? prov.name : '');
  } else if (action === 'report-provider') {
    reportProvider(pid);
  }
});

// Delegated actions inside provider details modal
detailsContent.addEventListener('click', function(e) {
  const btn = e.target.closest('button, a');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'toggle-score') {
    toggleScoreDetails(btn);
  } else if (action === 'modal-send-request') {
    const pid = Number(btn.dataset.providerId);
    const prov = lastSearchResults.find(p => Number(p.id) === pid);
    closeProviderDetails();
    openRequestForm(pid, prov ? prov.name : '');
  } else if (action === 'modal-customer-login') {
    e.preventDefault();
    closeProviderDetails();
    showAuthOverlay('customer-login');
  }
});

// Provider details modal close controls
if (closeDetailsBtn) closeDetailsBtn.addEventListener('click', closeProviderDetails);
if (closeDetailsX)   closeDetailsX.addEventListener('click', closeProviderDetails);
detailsOverlay.addEventListener('click', function(e) {
  if (e.target === detailsOverlay) closeProviderDetails();
});

// Auth overlay & panel switches
navLoginBtn.addEventListener('click',  function() { showAuthOverlay('customer-login'); });
closeAuthBtn.addEventListener('click', closeAuthOverlay);
authOverlay.addEventListener('click', function(e) {
  if (e.target === authOverlay) closeAuthOverlay();
});
document.querySelectorAll('[data-switch-panel]').forEach(function(btn) {
  btn.addEventListener('click', function() {
    switchAuthPanel(btn.dataset.switchPanel);
    if (btn.dataset.switchTab) setActiveTab(btn.dataset.switchTab);
  });
});

// Role tabs
roleTabs.forEach(function(tab) {
  tab.addEventListener('click', function() {
    switchAuthPanel(tab.dataset.panel);
    setActiveTab(tab.id);
  });
});

// Logout
navLogoutBtn.addEventListener('click', logout);

// Auth form submissions
document.getElementById('form-customer-login').addEventListener('submit',
  function(e) { handleLoginSubmit(e, 'customer'); });
document.getElementById('form-customer-register').addEventListener('submit',
  function(e) { handleRegisterSubmit(e, 'customer'); });
document.getElementById('form-provider-login').addEventListener('submit',
  function(e) { handleLoginSubmit(e, 'provider'); });
document.getElementById('form-provider-register').addEventListener('submit',
  function(e) { handleRegisterSubmit(e, 'provider'); });
document.getElementById('form-admin-login').addEventListener('submit',
  function(e) { handleLoginSubmit(e, 'admin'); });

/* ----------------------------------------------------------
   APP INITIALISATION
   ---------------------------------------------------------- */
async function syncActiveCategories() {
  if (typeof getActiveCategories !== 'function') return;
  try {
    const categories = await getActiveCategories();
    const icons = {
      'Home Services': '🏠',
      'Education': '📚',
      'Creative Services': '🎨',
      'Technical Services': '💻',
      'Event Services': '🎉'
    };

    if (categorySelect) {
      const currentVal = localStorage.getItem('sm_category') || categorySelect.value || '';
      categorySelect.innerHTML = '';
      const defaultOpt = document.createElement('option');
      defaultOpt.value = '';
      defaultOpt.textContent = 'Select Category';
      categorySelect.appendChild(defaultOpt);

      categories.forEach(function(cat) {
        const opt = document.createElement('option');
        opt.value = cat.name;
        opt.textContent = cat.name;
        categorySelect.appendChild(opt);
      });

      const stillActive = categories.some(function(c) { return c.name === currentVal; });
      categorySelect.value = stillActive ? currentVal : '';
      updateCategoryDisplay();
    }

    const catList = document.querySelector('#categories .category-list');
    if (catList) {
      catList.innerHTML = '';
      categories.forEach(function(cat) {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.addEventListener('click', function() {
          if (categorySelect) categorySelect.value = cat.name;
          updateCategoryDisplay();
          saveSearchState();
          document.getElementById('search').scrollIntoView({ behavior: 'smooth' });
        });

        const h3 = document.createElement('h3');
        h3.textContent = (icons[cat.name] || '📁') + ' ' + cat.name;
        const p = document.createElement('p');
        p.textContent = cat.description || '';
        card.appendChild(h3);
        card.appendChild(p);
        catList.appendChild(card);
      });
    }

    const regBoxes = document.querySelector('#panel-provider-register .category-checkboxes');
    if (regBoxes) {
      regBoxes.innerHTML = '';
      categories.forEach(function(cat) {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.name = 'providerCategory';
        input.value = cat.name;
        label.appendChild(input);
        label.appendChild(document.createTextNode(' ' + cat.name));
        regBoxes.appendChild(label);
      });
    }
  } catch (err) {
    console.warn('Could not load active categories:', err);
  }
}

function initApp() {
  loadSearchState();
  syncActiveCategories();
  updateNavbar();
  resultsSection.classList.add('hidden');
  detailsOverlay.classList.remove('active');
  authOverlay.classList.remove('active');
  allPanels.forEach(function(p) { p.classList.add('hidden'); });
}

window.addEventListener('DOMContentLoaded', initApp);

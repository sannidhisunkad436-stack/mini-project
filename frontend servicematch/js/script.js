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
   SEARCH FORM RESET (clear inputs & any legacy saved state)
   ---------------------------------------------------------- */
function clearSavedSearchState() {
  ['sm_keyword', 'sm_category', 'sm_location', 'sm_budget', 'sm_date', 'sm_time']
    .forEach(function(key) { localStorage.removeItem(key); });
}

function resetSearchForm() {
  keywordInput.value   = '';
  categorySelect.value = '';
  locationInput.value  = '';
  budgetInput.value    = '';
  dateInput.value      = '';
  timeSelect.value     = '';
  updateCategoryDisplay();
  clearSavedSearchState();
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

const FEMALE_FIRST_NAMES = new Set([
  'ananya', 'sneha', 'meera', 'kavita', 'lakshmi', 'nandini', 'shruti',
  'sumitra', 'riya', 'pallavi', 'tanvi', 'ashwini', 'shreya', 'fathima',
  'meenakshi', 'anjali', 'sana', 'divya', 'pooja', 'keerthi', 'lata',
  'kaveri', 'nisha', 'madhuri', 'savita', 'rekha', 'clara', 'snehalata',
  'shobha', 'shilpa', 'anitha', 'vidushi', 'kavya', 'aishwarya', 'rashmi',
  'anusha', 'neha', 'priya', 'aditi', 'snehal', 'shraddha', 'meghana', 'tejaswini'
]);

function isFemaleProviderName(fullName) {
  const parts = String(fullName || '').trim().toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/);
  for (let i = 0; i < parts.length; i++) {
    if (parts[i] && parts[i] !== 'dr' && parts[i] !== 'prof' && parts[i] !== 'adv' && parts[i] !== 'ca' && parts[i] !== 'chef') {
      return FEMALE_FIRST_NAMES.has(parts[i]);
    }
  }
  return false;
}

function resolveProviderVisual(provider) {
  const catLabel = formatProviderCategories(provider);
  const catVis = resolveCategoryVisual(catLabel);
  const isFemale = isFemaleProviderName(provider && provider.name);
  const text = (' ' + catLabel + ' ' + (provider && provider.description || '') + ' ').toLowerCase();

  if (isFemale) {
    if (text.includes('clean') || text.includes('housekeeping') || text.includes('sanitiz')) {
      return { image: 'images/hero-pro-3.jpg', isSvg: false, icon: catVis.icon };
    }
    return { image: catVis.image, isSvg: true, icon: catVis.icon };
  }

  if (text.includes('paint') || text.includes('waterproof')) return { image: 'images/hero-pro-4.jpg', isSvg: false, icon: catVis.icon };
  if (text.includes('borewell') || text.includes('motor') || text.includes('pump')) return { image: 'images/hero-pro-7.jpg', isSvg: false, icon: catVis.icon };
  if (text.includes('plumb') || text.includes('pipe') || text.includes('sanitary')) return { image: 'images/hero-pro-8.jpg', isSvg: false, icon: catVis.icon };
  if (text.includes('carpent') || text.includes('wood') || text.includes('lock') || text.includes('hinge')) return { image: 'images/hero-pro-2.jpg', isSvg: false, icon: catVis.icon };
  if (text.includes('electric') || text.includes('wiring') || text.includes('inverter')) return { image: 'images/hero-pro-5.jpg', isSvg: false, icon: catVis.icon };
  if (text.includes('kitchen') || text.includes('chimney') || text.includes('balcony') || text.includes('glass') || text.includes('sofa')) return { image: 'images/hero-pro-6.jpg', isSvg: false, icon: catVis.icon };
  if (text.includes('clean') || text.includes('housekeeping') || text.includes('tank')) return { image: 'images/hero-pro-1.jpg', isSvg: false, icon: catVis.icon };
  return { image: catVis.image, isSvg: true, icon: catVis.icon };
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
  const visual = resolveProviderVisual(provider);
  const canCustomerAct = isLoggedIn() && getSessionRole() === 'customer';

  return `
    <div class="provider-card" id="pcard-${Number(provider.id)}">
      <div class="provider-card-visual ${visual.isSvg ? 'provider-card-visual--svg' : ''}">
        <img class="provider-card-visual-img" src="${escapeHtml(visual.image)}" alt="${escapeHtml(provider.name)}" />
        <div class="provider-card-visual-scrim" aria-hidden="true"></div>
        <div class="provider-card-visual-top">
          <span class="category-tag">${escapeHtml(categoriesLabel)}</span>
          <div class="provider-card-visual-rating">${rating > 0 ? rating.toFixed(1) : 'New'}<span>★</span></div>
        </div>
        <div class="provider-card-visual-bottom">
          <h3 class="provider-name">${escapeHtml(provider.name)}</h3>
          <p class="provider-business">${escapeHtml(provider.businessName)}</p>
          <div class="spotlight-pills">
            <span class="spotlight-pill">📍 ${escapeHtml(provider.location || 'Local')}</span>
            <span class="spotlight-pill">💰 From ₹${Number(provider.startingPrice) || 0}</span>
          </div>
        </div>
      </div>

      <div class="provider-card-body">
        <p><span class="info-label">🕐 Experience:</span> ${escapeHtml(provider.experienceLabel || '0 Years')}</p>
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
    resetSearchForm();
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
  window.location.href = 'pages/customer-dashboard.html?tab=new-request&v=14';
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
categorySelect.addEventListener('change', updateCategoryDisplay);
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
const CATEGORY_VISUAL_RULES = [
  { keywords: ['auto', ' car ', ' bike ', 'vehicle', 'mechanic', 'garage', 'car wash'], icon: '🚗', image: 'images/cat-auto.svg' },
  { keywords: ['beauty', 'salon', 'spa', 'makeup', 'hair', 'grooming', 'skin'], icon: '💄', image: 'images/cat-beauty.svg' },
  { keywords: ['health', 'wellness', 'fitness', 'yoga', 'gym', 'physio', 'therapy', 'nutrition'], icon: '🩺', image: 'images/cat-health.svg' },
  { keywords: ['clean', 'housekeeping', 'maid', 'laundry', 'pest', 'sanitiz'], icon: '🧹', image: 'images/cat-cleaning.svg' },
  { keywords: ['food', 'catering', 'chef', 'tiffin', 'bakery', 'cake', 'cook'], icon: '🍽️', image: 'images/cat-food.svg' },
  { keywords: ['legal', 'tax', 'finance', 'accounting', 'lawyer', 'audit', 'notary'], icon: '⚖️', image: 'images/cat-legal.svg' },
  { keywords: ['mover', 'packer', 'shift', 'delivery', 'transport', 'logistics'], icon: '🚚', image: 'images/cat-movers.svg' },
  { keywords: [' pet ', ' dog ', ' cat ', ' vet ', ' animal '], icon: '🐾', image: 'images/cat-pet.svg' },
  { keywords: ['appliance', ' ac ', 'refrigerator', 'fridge', 'washing', 'purifier', 'microwave', 'geyser'], icon: '🔧', image: 'images/cat-appliance.svg' },
  { keywords: ['music', 'guitar', 'vocal', 'dance', 'sing', 'instrument', 'piano', 'painting'], icon: '🎵', image: 'images/cat-music.svg' },
  { keywords: ['home', 'plumb', 'electric', 'repair', 'maintenance'], icon: '🏠', image: 'images/cat-home.svg' },
  { keywords: ['education', 'tutor', 'teach', 'coach', 'study', 'learn'], icon: '📚', image: 'images/cat-education.svg' },
  { keywords: ['creative', 'photo', 'design', ' art ', 'video', 'media'], icon: '🎨', image: 'images/cat-creative.svg' },
  { keywords: ['tech', 'software', 'laptop', 'computer', ' it ', 'network'], icon: '💻', image: 'images/cat-technical.svg' },
  { keywords: ['event', 'wedding', 'party', 'decor', 'celebration'], icon: '🎉', image: 'images/cat-event.svg' }
];

let showcaseCategories = [];
let activeCategoryIndex = 0;
let categoryAutoTimer = null;
const CATEGORY_AUTO_INTERVAL_MS = 2100;

let homeSpotlightItems = [];
let activeHomeIndex = 0;
let homeAutoTimer = null;
const HOME_AUTO_INTERVAL_MS = 2200;

function stopCategoryAutoLoop() {
  if (categoryAutoTimer) {
    clearInterval(categoryAutoTimer);
    categoryAutoTimer = null;
  }
}

function startCategoryAutoLoop() {
  stopCategoryAutoLoop();
  if (showcaseCategories.length <= 1) return;
  categoryAutoTimer = setInterval(function() {
    if (document.hidden) return;
    const catSection = document.getElementById('categories');
    if (!catSection || !catSection.classList.contains('active')) return;
    renderCategoryShowcase(activeCategoryIndex + 1);
  }, CATEGORY_AUTO_INTERVAL_MS);
}

function resetCategoryAutoLoop() {
  startCategoryAutoLoop();
}

function stopHomeAutoLoop() {
  if (homeAutoTimer) {
    clearInterval(homeAutoTimer);
    homeAutoTimer = null;
  }
}

function startHomeAutoLoop() {
  stopHomeAutoLoop();
  if (homeSpotlightItems.length <= 1) return;
  homeAutoTimer = setInterval(function() {
    if (document.hidden) return;
    const homeSection = document.getElementById('home');
    if (!homeSection || !homeSection.classList.contains('active')) return;
    renderHomeSpotlight(activeHomeIndex + 1);
  }, HOME_AUTO_INTERVAL_MS);
}

function resetHomeAutoLoop() {
  startHomeAutoLoop();
}

function resolveCategoryVisual(categoryName) {
  const normalized = ' ' + String(categoryName || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  for (let i = 0; i < CATEGORY_VISUAL_RULES.length; i++) {
    const rule = CATEGORY_VISUAL_RULES[i];
    if (rule.keywords.some(function(kw) { return normalized.includes(kw); })) {
      return { icon: rule.icon, image: rule.image };
    }
  }
  return { icon: '📁', image: 'images/cat-default.svg' };
}

function getSignedSlotOffset(idx, activeIdx, total) {
  let diff = ((idx - activeIdx) % total + total) % total;
  if (diff > total / 2) diff -= total;
  return diff;
}

function createSpotlightCardEl(cfg) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'spotlight-card' + (cfg.isSvg ? ' spotlight-card--svg' : '');
  btn.dataset.index = String(cfg.index);
  btn.setAttribute('aria-label', cfg.ariaLabel || cfg.title);
  btn.addEventListener('click', cfg.onClick);

  const img = document.createElement('img');
  img.className = 'spotlight-card-bg';
  img.src = cfg.image;
  img.alt = '';
  btn.appendChild(img);

  const scrim = document.createElement('div');
  scrim.className = 'spotlight-card-scrim';
  scrim.setAttribute('aria-hidden', 'true');
  btn.appendChild(scrim);

  const top = document.createElement('div');
  top.className = 'spotlight-top';
  const badge = document.createElement('span');
  badge.className = 'spotlight-badge';
  badge.textContent = cfg.badge || '★';
  const score = document.createElement('span');
  score.className = 'spotlight-score';
  score.textContent = cfg.scoreText || '4.9';
  const star = document.createElement('span');
  star.className = 'spotlight-score-star';
  star.textContent = '★';
  score.appendChild(star);
  top.appendChild(badge);
  top.appendChild(score);
  btn.appendChild(top);

  const bottom = document.createElement('div');
  bottom.className = 'spotlight-bottom';
  const title = document.createElement('div');
  title.className = 'spotlight-title';
  title.textContent = cfg.title;
  const pills = document.createElement('div');
  pills.className = 'spotlight-pills';
  (cfg.pills || []).forEach(function(label) {
    const pill = document.createElement('span');
    pill.className = 'spotlight-pill';
    pill.textContent = label;
    pills.appendChild(pill);
  });
  bottom.appendChild(title);
  bottom.appendChild(pills);
  btn.appendChild(bottom);

  return btn;
}

function applySpotlightSlots(trackEl, activeIdx, total) {
  if (!trackEl || total === 0) return;
  const items = trackEl.querySelectorAll('.spotlight-card');
  const wrappedItems = [];

  items.forEach(function(item) {
    const idx = Number(item.dataset.index);
    const prevDiff = item.dataset.diff !== undefined ? Number(item.dataset.diff) : null;
    const diff = getSignedSlotOffset(idx, activeIdx, total);
    const slot = Math.abs(diff) <= 3
      ? String(diff)
      : (diff < 0 ? 'hidden-left' : 'hidden-right');

    const jumpsAcross = prevDiff === null || Math.abs(diff - prevDiff) > 2;
    if (jumpsAcross) {
      item.classList.add('no-transition');
      wrappedItems.push(item);
    }

    item.dataset.diff = String(diff);
    item.dataset.slot = slot;
    item.setAttribute('aria-current', diff === 0 ? 'true' : 'false');
  });

  if (wrappedItems.length) {
    void trackEl.offsetWidth;
    requestAnimationFrame(function() {
      wrappedItems.forEach(function(item) {
        item.classList.remove('no-transition');
      });
    });
  }
}

function buildHomeSpotlight(providers) {
  const track = document.getElementById('home-spotlight-track');
  if (!track) return;

  const fallbackPros = [
    { name: 'Ramesh Kulkarni', category: 'Home Services', location: 'Hubballi', startingPrice: 400, rating: 4.8, description: 'Licensed electrician and plumbing specialist.' },
    { name: 'Suresh Gowda', category: 'Cleaning & Housekeeping', location: 'Hubballi', startingPrice: 450, rating: 4.7, description: 'Eco-friendly deep cleaning and tank care.' },
    { name: 'Lata Pawar', category: 'Cleaning & Housekeeping', location: 'Belagavi', startingPrice: 400, rating: 4.7, description: 'Kitchen and apartment deep sanitization.' },
    { name: 'Prakash Nayak', category: 'Home Services', location: 'Belagavi', startingPrice: 400, rating: 4.8, description: 'Inverter wiring and electrical maintenance.' },
    { name: 'Mahesh Kulkarni', category: 'Home Services', location: 'Mysuru', startingPrice: 600, rating: 4.7, description: 'Interior wall painting and waterproofing.' },
    { name: 'Harish Acharya', category: 'Home Services', location: 'Mangaluru', startingPrice: 500, rating: 4.6, description: 'Custom carpentry and hinge restoration.' },
    { name: 'Raju Nayak', category: 'Cleaning & Housekeeping', location: 'Bengaluru', startingPrice: 550, rating: 4.8, description: 'Kitchen and chimney degreasing specialist.' },
    { name: 'Ganesh Patil', category: 'Home Services', location: 'Davangere', startingPrice: 550, rating: 4.8, description: 'Sump pump and motor servicing.' }
  ];

  let sourceList = fallbackPros;
  if (Array.isArray(providers) && providers.length > 0) {
    const photoMatched = [];
    const seenImgs = new Set();
    providers.forEach(function(p) {
      const vis = resolveProviderVisual(p);
      if (!vis.isSvg && !seenImgs.has(vis.image) && photoMatched.length < 8) {
        seenImgs.add(vis.image);
        photoMatched.push(p);
      }
    });
    sourceList = photoMatched.length >= 5 ? photoMatched : fallbackPros;
  }

  homeSpotlightItems = sourceList;
  track.innerHTML = '';

  homeSpotlightItems.forEach(function(prov, idx) {
    const catName = (Array.isArray(prov.categories) && prov.categories[0]) || prov.category || 'Home Services';
    const vis = resolveProviderVisual(prov);
    const card = createSpotlightCardEl({
      index: idx,
      image: vis.image,
      isSvg: vis.isSvg,
      badge: vis.icon,
      scoreText: (Number(prov.rating) || 4.8).toFixed(1),
      title: prov.name,
      pills: [prov.location || 'Hubballi', 'From ₹' + (Number(prov.startingPrice) || 450)],
      ariaLabel: prov.name + ' - ' + catName,
      onClick: function() {
        if (idx === activeHomeIndex) {
          if (categorySelect && catName) categorySelect.value = catName;
          updateCategoryDisplay();
          showPageView('search');
        } else {
          renderHomeSpotlight(idx);
          resetHomeAutoLoop();
        }
      }
    });
    track.appendChild(card);
  });

  renderHomeSpotlight(0);
  startHomeAutoLoop();
}

function renderHomeSpotlight(index) {
  if (!homeSpotlightItems.length) return;
  const total = homeSpotlightItems.length;
  activeHomeIndex = ((index % total) + total) % total;
  const track = document.getElementById('home-spotlight-track');
  applySpotlightSlots(track, activeHomeIndex, total);
}

function buildShowcaseTrack(categoryCounts) {
  const arc = document.getElementById('cat-orbital-arc');
  const dotsWrap = document.getElementById('cat-stage-dots');
  if (arc) {
    arc.innerHTML = '';
    showcaseCategories.forEach(function(cat, idx) {
      const vis = resolveCategoryVisual(cat.name);
      const count = (categoryCounts && categoryCounts[cat.name]) || 7;
      const card = createSpotlightCardEl({
        index: idx,
        image: vis.image,
        isSvg: true,
        badge: vis.icon,
        scoreText: String(count),
        title: cat.name,
        pills: [count + ' Verified Pros', 'Explore ↗'],
        ariaLabel: 'Show ' + cat.name,
        onClick: function() {
          if (idx === activeCategoryIndex) {
            if (categorySelect && cat.name) categorySelect.value = cat.name;
            updateCategoryDisplay();
            showPageView('search');
          } else {
            renderCategoryShowcase(idx);
            resetCategoryAutoLoop();
          }
        }
      });
      arc.appendChild(card);
    });
  }

  if (dotsWrap) {
    dotsWrap.innerHTML = '';
    showcaseCategories.forEach(function(cat, idx) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'cat-stage-dot';
      dot.setAttribute('aria-label', 'Show ' + cat.name);
      dot.addEventListener('click', function() {
        renderCategoryShowcase(idx);
        resetCategoryAutoLoop();
      });
      dotsWrap.appendChild(dot);
    });
  }
}

function renderCategoryShowcase(index) {
  if (!showcaseCategories.length) return;
  const total = showcaseCategories.length;
  activeCategoryIndex = ((index % total) + total) % total;

  const current = showcaseCategories[activeCategoryIndex];
  const curVis = resolveCategoryVisual(current.name);

  const stage = document.getElementById('cat-orbital-stage');
  const arc = document.getElementById('cat-orbital-arc');
  const watermark = document.getElementById('cat-stage-watermark');
  const titleEl = document.getElementById('cat-stage-title');
  const descEl = document.getElementById('cat-stage-desc');
  const counterEl = document.getElementById('cat-stage-counter');
  const exploreBtn = document.getElementById('cat-stage-explore');

  if (stage) {
    stage.classList.remove('cat-theme-1', 'cat-theme-2', 'cat-theme-3');
    const themeNum = activeCategoryIndex % 4;
    if (themeNum > 0) stage.classList.add('cat-theme-' + themeNum);
  }

  applySpotlightSlots(arc, activeCategoryIndex, total);

  if (watermark) watermark.textContent = current.name.toUpperCase();
  if (titleEl) titleEl.textContent = curVis.icon + ' ' + current.name;
  if (descEl) descEl.textContent = current.description || 'Browse verified local professionals in this category.';
  if (counterEl) counterEl.textContent = (activeCategoryIndex + 1) + ' / ' + total;
  if (exploreBtn) {
    exploreBtn.textContent = 'Explore ' + current.name + ' ↗';
    exploreBtn.dataset.categoryName = current.name;
  }

  document.querySelectorAll('#cat-stage-dots .cat-stage-dot').forEach(function(dot, idx) {
    dot.classList.toggle('active', idx === activeCategoryIndex);
  });

  document.querySelectorAll('#categories .category-card').forEach(function(card, idx) {
    card.classList.toggle('is-selected', idx === activeCategoryIndex);
  });
}

function setupCategoryShowcaseControls() {
  const prevBtn = document.getElementById('cat-orb-prev');
  const nextBtn = document.getElementById('cat-orb-next');
  const exploreBtn = document.getElementById('cat-stage-explore');
  const controlsWrap = document.querySelector('.cat-stage-controls');

  [exploreBtn, controlsWrap].forEach(function(el) {
    if (el && !el.dataset.hoverBound) {
      el.addEventListener('mouseenter', stopCategoryAutoLoop);
      el.addEventListener('mouseleave', startCategoryAutoLoop);
      el.dataset.hoverBound = '1';
    }
  });
  if (prevBtn && !prevBtn.dataset.bound) {
    prevBtn.addEventListener('click', function() {
      renderCategoryShowcase(activeCategoryIndex - 1);
      resetCategoryAutoLoop();
    });
    prevBtn.dataset.bound = '1';
  }
  if (nextBtn && !nextBtn.dataset.bound) {
    nextBtn.addEventListener('click', function() {
      renderCategoryShowcase(activeCategoryIndex + 1);
      resetCategoryAutoLoop();
    });
    nextBtn.dataset.bound = '1';
  }
  if (exploreBtn && !exploreBtn.dataset.bound) {
    exploreBtn.addEventListener('click', function() {
      const catName = exploreBtn.dataset.categoryName || (showcaseCategories[activeCategoryIndex] && showcaseCategories[activeCategoryIndex].name) || '';
      if (categorySelect && catName) categorySelect.value = catName;
      updateCategoryDisplay();
      showPageView('search');
    });
    exploreBtn.dataset.bound = '1';
  }
}

async function syncActiveCategories() {
  setupCategoryShowcaseControls();
  if (typeof getActiveCategories !== 'function') return;
  try {
    const [categories, verifiedPros] = await Promise.all([
      getActiveCategories(),
      typeof getVerifiedProviders === 'function' ? getVerifiedProviders().catch(function() { return []; }) : Promise.resolve([])
    ]);
    showcaseCategories = Array.isArray(categories) ? categories : [];

    const categoryCounts = {};
    (Array.isArray(verifiedPros) ? verifiedPros : []).forEach(function(p) {
      const cats = Array.isArray(p.categories) && p.categories.length > 0 ? p.categories : [p.category];
      cats.forEach(function(cName) {
        if (cName) categoryCounts[cName] = (categoryCounts[cName] || 0) + 1;
      });
    });

    buildHomeSpotlight(verifiedPros);

    if (categorySelect) {
      const currentVal = categorySelect.value || '';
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
      categories.forEach(function(cat, idx) {
        const visual = resolveCategoryVisual(cat.name);
        const count = categoryCounts[cat.name] || 7;
        const card = document.createElement('div');
        card.className = 'category-card' + (idx === 0 ? ' is-selected' : '');
        card.addEventListener('click', function() {
          renderCategoryShowcase(idx);
          if (categorySelect) categorySelect.value = cat.name;
          updateCategoryDisplay();
          showPageView('search');
        });

        const mediaWrap = document.createElement('div');
        mediaWrap.className = 'category-card-media';
        const badge = document.createElement('span');
        badge.className = 'category-card-corner-badge';
        badge.textContent = visual.icon;
        const score = document.createElement('span');
        score.className = 'category-card-corner-score';
        score.innerHTML = Number(count) + ' Pros <span>★</span>';
        const img = document.createElement('img');
        img.src = visual.image;
        img.alt = cat.name + ' illustration';
        mediaWrap.appendChild(badge);
        mediaWrap.appendChild(score);
        mediaWrap.appendChild(img);

        const h3 = document.createElement('h3');
        h3.textContent = visual.icon + ' ' + cat.name;
        const p = document.createElement('p');
        p.textContent = cat.description || '';
        card.appendChild(mediaWrap);
        card.appendChild(h3);
        card.appendChild(p);
        catList.appendChild(card);
      });
    }

    buildShowcaseTrack(categoryCounts);
    renderCategoryShowcase(0);
    startCategoryAutoLoop();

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

function showPageView(viewName, updateHash) {
  const validViews = ['home', 'categories', 'search'];
  const targetView = validViews.includes(viewName) ? viewName : 'home';

  document.querySelectorAll('[data-view]').forEach(function(section) {
    section.classList.toggle('active', section.dataset.view === targetView);
  });

  document.querySelectorAll('.nav-page-link[data-page]').forEach(function(link) {
    link.classList.toggle('active', link.dataset.page === targetView);
  });

  if (updateHash !== false && window.location.hash !== '#' + targetView) {
    history.pushState(null, '', '#' + targetView);
  }
  if (targetView === 'categories') {
    startCategoryAutoLoop();
    stopHomeAutoLoop();
  } else if (targetView === 'home') {
    startHomeAutoLoop();
    stopCategoryAutoLoop();
  } else {
    stopCategoryAutoLoop();
    stopHomeAutoLoop();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function syncPageFromHash() {
  const hash = (window.location.hash || '').replace(/^#/, '');
  if (hash === 'categories' || hash === 'search' || hash === 'home') {
    showPageView(hash, false);
  } else {
    showPageView('home', false);
  }
}

document.addEventListener('click', function(e) {
  const scrollBtn = e.target.closest('#hero-scroll-cue');
  if (scrollBtn) {
    const target = document.getElementById('home-spotlight-band');
    if (target) target.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  const pageTrigger = e.target.closest('[data-page]');
  if (!pageTrigger) return;
  e.preventDefault();
  showPageView(pageTrigger.dataset.page);
});

function setupScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  if (!revealEls.length) return;
  if (typeof IntersectionObserver !== 'function') {
    revealEls.forEach(function(el) { el.classList.add('is-visible'); });
    return;
  }
  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  revealEls.forEach(function(el) { observer.observe(el); });
}

window.addEventListener('hashchange', syncPageFromHash);
window.showPageView = showPageView;

function initApp() {
  resetSearchForm();
  syncActiveCategories();
  updateNavbar();
  syncPageFromHash();
  setupScrollReveal();
  resultsSection.classList.add('hidden');
  detailsOverlay.classList.remove('active');
  authOverlay.classList.remove('active');
  allPanels.forEach(function(p) { p.classList.add('hidden'); });
}

window.addEventListener('DOMContentLoaded', initApp);
window.addEventListener('pageshow', function(e) {
  if (e.persisted) resetSearchForm();
});

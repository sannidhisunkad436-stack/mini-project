/* ============================================================
   ServiceMatch – Main Page Logic
   File: js/script.js
   Owner: Engine 3 (Shrusti) – Interface & Access

   SECTIONS
   --------
   A. Element References
   B. localStorage — search field persistence
   C. Navbar state (Login vs Dashboard button)
   D. Search and filter (calls api.js)
   E. Display search results with score breakdown (FR16)
   F. Provider details modal
   G. Auth modal — login and registration (5 panels)
   H. Form validation
   I. Event listeners
   J. App initialisation
   ============================================================ */

'use strict';

/* ----------------------------------------------------------
   A. ELEMENT REFERENCES
   getElementById returns the HTML element with that id.
   ---------------------------------------------------------- */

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
   B. LOCALSTORAGE — SEARCH FIELD PERSISTENCE
   The search fields are saved every time the user changes
   them. When the page reloads, the saved values are restored.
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
   C. NAVBAR STATE
   Shows Login button when no one is logged in.
   Shows user name + Dashboard + Logout when logged in.
   ---------------------------------------------------------- */

function updateNavbar() {
  const user = getSessionUser();
  if (user) {
    navLoginBtn.classList.add('hidden');
    navUserName.textContent   = 'Hi, ' + user.name.split(' ')[0];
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
   D. SEARCH FORM VALIDATION
   Checks required fields before calling the API.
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
   E. DISPLAY SEARCH RESULTS WITH SCORE BREAKDOWN (FR16)
   buildProviderCard creates the HTML for one result card.
   The score breakdown satisfies FR16 (explainable ranking).
   ---------------------------------------------------------- */

/**
 * buildScoreBreakdown
 * Builds the score breakdown section for a provider card.
 * This data comes from Engine 2 (Sannidhi's ranking algorithm).
 * In sample mode it uses pre-computed demo values.
 *
 * @param {object} rankingScore - { total, note, breakdown[] }
 * @returns {string} HTML string
 */
function buildScoreBreakdown(rankingScore) {
  if (!rankingScore) return '';

  const rows = rankingScore.breakdown.map(function(item) {
    return `
      <div class="score-row">
        <span class="score-row-label">${item.label}</span>
        <span class="score-row-calc">${item.score} &times; ${item.weight} = <strong>${item.contribution.toFixed(1)}</strong></span>
      </div>`;
  }).join('');

  return `
    <div class="score-breakdown">
      <div class="score-total-row">
        <span class="score-badge">Score: ${rankingScore.total.toFixed(1)}&nbsp;/&nbsp;100</span>
        <button class="score-toggle-btn" onclick="toggleScoreDetails(this)">
          Show Breakdown ▾
        </button>
      </div>
      <div class="score-details hidden">
        <p class="score-engine-note">📊 ${rankingScore.note}</p>
        ${rows}
        <p class="score-formula-note">Formula: S = 0.30M + 0.25R + 0.15E + 0.15L + 0.10P + 0.05A</p>
      </div>
    </div>`;
}

/**
 * toggleScoreDetails
 * Shows or hides the score breakdown table on a card.
 */
function toggleScoreDetails(btn) {
  const details = btn.closest('.score-breakdown').querySelector('.score-details');
  const isHidden = details.classList.contains('hidden');
  details.classList.toggle('hidden');
  btn.textContent = isHidden ? 'Hide Breakdown ▴' : 'Show Breakdown ▾';
}

/** Formats single or multi-category fields on a provider object */
function formatProviderCategories(provider) {
  return Array.isArray(provider.categories) && provider.categories.length > 0
    ? provider.categories.join(', ')
    : (provider.category || '');
}

/**
 * buildProviderCard
 * Returns HTML for one provider result card.
 * Satisfies FR7 (provider fields), FR16 (score breakdown).
 */
function buildProviderCard(provider) {
  const stars = '★'.repeat(Math.floor(provider.rating)) +
                (provider.rating % 1 >= 0.5 ? '½' : '') +
                '☆'.repeat(5 - Math.ceil(provider.rating));
  const reviewText = provider.totalReviews > 0
    ? `${provider.rating}/5 (${provider.totalReviews} reviews)`
    : 'New Provider';

  const categoriesLabel = formatProviderCategories(provider);

  return `
    <div class="provider-card" id="pcard-${provider.id}">
      <div class="provider-card-header">
        <div>
          <h3 class="provider-name">${provider.name}</h3>
          <p class="provider-business">${provider.businessName}</p>
        </div>
        <span class="category-tag">${categoriesLabel}</span>
      </div>

      <div class="provider-card-body">
        <p><span class="info-label">📍 Location:</span> ${provider.location}</p>
        <p><span class="info-label">🕐 Experience:</span> ${provider.experienceLabel}</p>
        <p><span class="info-label">💰 Starting Price:</span> ₹${provider.startingPrice}</p>
        <p><span class="info-label">⭐ Rating:</span>
          <span class="stars" title="${reviewText}">${stars}</span>
          <span class="review-count">${reviewText}</span>
        </p>
        <p class="provider-desc">${provider.description}</p>
      </div>

      ${buildScoreBreakdown(provider.rankingScore)}

      <div class="provider-card-footer">
        <button class="btn btn-primary" onclick="showProviderDetails(${provider.id})">
          View Full Details
        </button>
        ${isLoggedIn() && getSessionRole() === 'customer'
  ? `
    <button class="btn btn-secondary"
      onclick="openRequestForm(${provider.id}, '${provider.name}')">
      Send Request
    </button>

    <button class="btn btn-danger"
      onclick="reportProvider(${provider.id})">
      🚩 Report Provider
    </button>
  `
  : ''}
      </div>
    </div>`;
}

/** Stores the last search results so the modal can look up providers */
let lastSearchResults = [];

/**
 * runSearch
 * Called when the user clicks Search Providers.
 * Calls searchProviders() from api.js, then renders the results.
 */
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
    lastSearchResults = results;
    displayResults(results, filters);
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
   F. PROVIDER DETAILS MODAL
   Shows full provider info in a pop-up overlay.
   ---------------------------------------------------------- */

function showProviderDetails(providerId) {
  const provider = lastSearchResults.find(function(p) { return p.id === providerId; });
  if (!provider) return;

  const categoriesLabel = formatProviderCategories(provider);

  detailsContent.innerHTML = `
    <div class="modal-provider-header">
      <div>
        <h2>${provider.name}</h2>
        <p class="modal-business">${provider.businessName}</p>
      </div>
      <span class="category-tag">${categoriesLabel}</span>
    </div>

    <div class="modal-details-grid">
      <p><strong>Location:</strong> ${provider.location}</p>
      <p><strong>Service Area:</strong> ${provider.serviceArea.join(', ')}</p>
      <p><strong>Experience:</strong> ${provider.experienceLabel}</p>
      <p><strong>Starting Price:</strong> ₹${provider.startingPrice}</p>
      <p><strong>Rating:</strong> ${provider.rating}/5 (${provider.totalReviews} reviews)</p>
      <p><strong>Verification:</strong>
        <span class="status-badge status-${provider.verificationStatus}">
          ${provider.verificationStatus.charAt(0).toUpperCase() + provider.verificationStatus.slice(1)}
        </span>
      </p>
    </div>

    <div class="modal-description">
      <strong>About:</strong>
      <p>${provider.description}</p>
    </div>

    <div class="modal-availability">
      <strong>Available Dates:</strong>
      <p>${provider.availableDates.join('  •  ')}</p>
      <strong>Available Times:</strong>
      <p>${provider.availableTimes.join('  •  ')}</p>
    </div>

    ${provider.rankingScore ? buildScoreBreakdown(provider.rankingScore) : ''}

    ${isLoggedIn() && getSessionRole() === 'customer'
      ? `<button class="btn btn-primary" style="width:100%;margin-top:16px;"
           onclick="openRequestForm(${provider.id}, '${provider.name}'); closeProviderDetails();">
           Send Service Request
         </button>`
      : `<p class="login-prompt">
           <a href="#" onclick="showAuthOverlay('customer-login')">Log in as a customer</a>
           to send a service request.
         </p>`
    }`;

  detailsOverlay.classList.add('active');
}

function closeProviderDetails() {
  detailsOverlay.classList.remove('active');
}


/* ----------------------------------------------------------
   INLINE SERVICE REQUEST FORM
   Opens a simple request form below the results when the
   user clicks "Send Request" on a card.
   Full form is in the customer dashboard (FR19).
   ---------------------------------------------------------- */

function openRequestForm(providerId, providerName) {
  if (!isLoggedIn()) { showAuthOverlay('customer-login'); return; }
  if (getSessionRole() !== 'customer') {
    alert('Only customers can send service requests.');
    return;
  }
  // Redirect to customer dashboard with provider pre-selected
  localStorage.setItem('sm_request_provider_id',   String(providerId));
  localStorage.setItem('sm_request_provider_name', providerName);
  window.location.href = 'pages/customer-dashboard.html?tab=new-request';
}


/* ----------------------------------------------------------
   G. AUTH MODAL — LOGIN AND REGISTRATION
   Five panels in one overlay.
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
   H. FORM VALIDATION HELPERS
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

/** Login submit — calls loginUser() from api.js */
async function handleLoginSubmit(event, role) {
  event.preventDefault();
  const form  = event.target;
  const email = form.querySelector('input[type="email"]').value.trim();
  const pass  = form.querySelector('input[type="password"]').value;
  const btn   = form.querySelector('button[type="submit"]');

  if (!validateEmail(email)) { alert('Please enter a valid email address.'); return; }
  if (!validatePassword(pass)) { alert('Password must be at least 6 characters.'); return; }

  btn.disabled    = true;
  btn.textContent = 'Logging in…';

  try {
    const user = await loginUser(email, pass, role);
    saveSessionUser(user);
    closeAuthOverlay();
    updateNavbar();
    // Redirect to the correct dashboard
    window.location.href = getDashboardUrl(user.role);
  } catch (err) {
    alert(err.message || 'Login failed. Please try again.');
  } finally {
    btn.disabled    = false;
    btn.textContent = 'Login';
  }
}

/** Registration submit — calls registerUser() from api.js */
async function handleRegisterSubmit(event, role) {
  event.preventDefault();
  const form  = event.target;
  const name  = form.querySelector('input[name="fullname"]').value.trim();
  const email = form.querySelector('input[type="email"]').value.trim();
  const phone = form.querySelector('input[name="phone"]').value.trim();
  const pass  = form.querySelector('input[name="password"]').value;
  const conf  = form.querySelector('input[name="confirmPassword"]').value;
  const btn   = form.querySelector('button[type="submit"]');

  if (name.length < 2)     { alert('Please enter your full name.'); return; }
  if (!validateEmail(email)){ alert('Please enter a valid email address.'); return; }
  // FR1: phone is optional for customers, required for providers
  if (role === 'provider') {
    if (!validatePhone(phone)) { alert('Please enter a valid 10-digit phone number.'); return; }
  } else if (phone && !validatePhone(phone)) {
    alert('Phone number must be 10 digits.');
    return;
  }
  if (!validatePassword(pass)){ alert('Password must be at least 6 characters.'); return; }
  if (pass !== conf)        { alert('Passwords do not match.'); return; }

  // For providers: check category selection (FR6)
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
    const result = await registerUser(payload);
    // Success message – shown regardless of SAMPLE_MODE
    alert('Registration successful!\n\n' +
          (role === 'provider'
            ? 'Your profile is pending admin verification (FR9). You will be able to appear in search results once verified.'
            : 'You can now log in with your email and password.') +
          (result && result.message ? '\n\n' + result.message : ''));
    // Switch to appropriate login panel after registration
    switchAuthPanel(role + '-login');
    setActiveTab('tab-' + role + '-login');
  
  } catch (err) {
    alert(err.message || 'Registration failed. Please try again.');
  } finally {
    btn.disabled    = false;
    btn.textContent = 'Register';
  }
}


/* ----------------------------------------------------------
   I. EVENT LISTENERS
   ---------------------------------------------------------- */

// Search form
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

// Provider details modal
closeDetailsBtn.addEventListener('click', closeProviderDetails);
detailsOverlay.addEventListener('click', function(e) {
  if (e.target === detailsOverlay) closeProviderDetails();
});

// Auth overlay
navLoginBtn.addEventListener('click',  function() { showAuthOverlay('customer-login'); });
closeAuthBtn.addEventListener('click', closeAuthOverlay);
authOverlay.addEventListener('click', function(e) {
  if (e.target === authOverlay) closeAuthOverlay();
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
   J. APP INITIALISATION
   Runs once when the page finishes loading.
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

    // Sync search category dropdown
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

    // Sync browse category cards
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

    // Sync provider registration category checkboxes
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
  console.log('ServiceMatch initialised. SAMPLE_MODE =', SAMPLE_MODE);
}

window.addEventListener('DOMContentLoaded', initApp);

// Report a service provider (FR24)
window.reportProvider = reportProvider;
async function reportProvider(providerId) {
  const currentUser = getSessionUser();

  if (!currentUser) {
    alert("Please log in as a customer to report a provider.");
    return;
  }

  const reason = prompt("Please enter the reason for reporting this provider:");

  if (!reason || !reason.trim()) {
    return;
  }

  try {
    await submitReport({
      type: "provider",
      targetId: providerId,
      reason: reason.trim(),
      reporterId: currentUser.id
    });

    alert("Provider reported successfully. The admin will review it.");
  } catch (err) {
    alert("Could not report provider: " + err.message);
  }
}
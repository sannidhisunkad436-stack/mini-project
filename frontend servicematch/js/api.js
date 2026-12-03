// Repaired api.js – backup created as js/api.js.bak

/* ============================================================
   ServiceMatch – API Module
   File: js/api.js
   Owner: Engine 3 (Shrusti) – Interface & Access
*/

'use strict';

/* ----------------------------------------------------------
   SECTION 1: CONFIGURATION
   ---------------------------------------------------------- */
const API_BASE_URL = 'http://localhost:8080/api';   // Spring Boot default port
const SAMPLE_MODE  = true;                           // false = use real backend

/* ----------------------------------------------------------
   SECTION 2: SAMPLE DATA
   ---------------------------------------------------------- */
/** @type {Array}

 Sample providers */
const SAMPLE_PROVIDERS = [
  {
    id: 1,
    name: 'Ramesh Kumar',
    businessName: 'Ramesh Home Solutions',
    category: 'Home Services',
    serviceKeywords: ['plumber', 'plumbing', 'pipe', 'tap', 'leak', 'water', 'repair'],
    location: 'Hubballi',
    serviceArea: ['Hubballi', 'Dharwad'],
    experience: 5,
    experienceLabel: '5 Years',
    startingPrice: 1500,
    description: 'Expert plumber with 5 years of experience in residential and commercial plumbing repairs, pipe fitting and bathroom work.',
    verificationStatus: 'verified',
    isActive: true,
    rating: 4.5,
    totalReviews: 28,
    availableDates: ['2026-12-01', '2026-12-02', '2026-12-05', '2026-12-06', '2026-12-10'],
    availableTimes: ['Morning', 'Afternoon'],
    rankingScore: {
      total: 87.0,
      note: 'Sample score — real values provided by Engine 2 (Sannidhi)',
      breakdown: [
        { label: 'Service Relevance (M)',   weight: '30%', score: 90, contribution: 27.0 },


        { label: 'Customer Feedback (R)',   weight: '25%', score: 90, contribution: 22.5 },


        { label: 'Experience (E)',          weight: '15%', score: 83, contribution: 12.5 },


        { label: 'Location Suitability (L)',weight: '15%', score: 100, contribution: 15.0 },


        { label: 'Price Suitability (P)',   weight: '10%', score: 70, contribution: 7.0 },


        { label: 'Availability Pref. (A)',  weight: '5%',  score: 60, contribution: 3.0 }
      ]
    }
  },


  {
    id: 2,
    name: 'Suresh Patil',
    businessName: 'Patil Tutorials',
    category: 'Education',
    serviceKeywords: ['tutor', 'tutoring', 'maths', 'math', 'science', 'coaching', 'teaching'],
    location: 'Dharwad',
    serviceArea: ['Dharwad', 'Hubballi'],
    experience: 3,
    experienceLabel: '3 Years',
    startingPrice: 1000,
    description: 'Qualified mathematics and science tutor for school and college students. Specialises in exam preparation and concept clarity.',
    verificationStatus: 'verified',
    isActive: true,
    rating: 4.2,
    totalReviews: 15,
    availableDates: ['2026-12-01', '2026-12-03', '2026-12-07', '2026-12-08'],
    availableTimes: ['Afternoon', 'Evening'],
    rankingScore: {
      total: 80.1,
      note: 'Sample score — real values provided by Engine 2 (Sannidhi)',
      breakdown: [
        { label: 'Service Relevance (M)',   weight: '30%', score: 85, contribution: 25.5 },


        { label: 'Customer Feedback (R)',   weight: '25%', score: 84, contribution: 21.0 },


        { label: 'Experience (E)',          weight: '15%', score: 60, contribution: 9.0 },


        { label: 'Location Suitability (L)',weight: '15%', score: 90, contribution: 13.5 },


        { label: 'Price Suitability (P)',   weight: '10%', score: 90, contribution: 9.0 },


        { label: 'Availability Pref. (A)',  weight: '5%',  score: 42, contribution: 2.1 }
      ]
    }
  },


  {
    id: 3,
    name: 'Mahesh Sharma',
    businessName: 'Sharma Tech Support',
    category: 'Technical Services',
    serviceKeywords: ['laptop', 'computer', 'tech', 'repair', 'software', 'hardware', 'IT', 'developer'],
    location: 'Hubballi',
    serviceArea: ['Hubballi'],
    experience: 7,
    experienceLabel: '7 Years',
    startingPrice: 2000,
    description: 'Certified IT professional offering laptop repair, software installation, networking and technical support for homes and offices.',
    verificationStatus: 'verified',
    isActive: true,
    rating: 4.8,
    totalReviews: 42,
    availableDates: ['2026-12-02', '2026-12-04', '2026-12-06', '2026-12-09', '2026-12-11'],
    availableTimes: ['Morning', 'Evening'],
    rankingScore: {
      total: 92.0,
      note: 'Sample score — real values provided by Engine 2 (Sannidhi)',
      breakdown: [
        { label: 'Service Relevance (M)',   weight: '30%', score: 95, contribution: 28.5 },


        { label: 'Customer Feedback (R)',   weight: '25%', score: 96, contribution: 24.0 },


        { label: 'Experience (E)',          weight: '15%', score: 100, contribution: 15.0 },


        { label: 'Location Suitability (L)',weight: '15%', score: 100, contribution: 15.0 },


        { label: 'Price Suitability (P)',   weight: '10%', score: 50, contribution: 5.0 },


        { label: 'Availability Pref. (A)',  weight: '5%',  score: 90, contribution: 4.5 }
      ]
    }
  },


  {
    id: 4,
    name: 'Priya Nair',
    businessName: 'Priya Creative Studio',
    category: 'Creative Services',
    serviceKeywords: ['photographer', 'photography', 'photo', 'design', 'graphic', 'creative', 'portrait'],
    location: 'Dharwad',
    serviceArea: ['Dharwad', 'Hubballi'],
    experience: 4,
    experienceLabel: '4 Years',
    startingPrice: 1800,
    description: 'Professional photographer and graphic designer specialising in event photography, portrait sessions and brand design.',
    verificationStatus: 'verified',
    isActive: true,
    rating: 4.6,
    totalReviews: 20,
    availableDates: ['2026-12-03', '2026-12-05', '2026-12-07', '2026-12-10'],
    availableTimes: ['Morning', 'Afternoon'],
    rankingScore: {
      total: 83.4,
      note: 'Sample score — real values provided by Engine 2 (Sannidhi)',
      breakdown: [
        { label: 'Service Relevance (M)',   weight: '30%', score: 88, contribution: 26.4 },


        { label: 'Customer Feedback (R)',   weight: '25%', score: 92, contribution: 23.0 },


        { label: 'Experience (E)',          weight: '15%', score: 67, contribution: 10.0 },


        { label: 'Location Suitability (L)',weight: '15%', score: 90, contribution: 13.5 },


        { label: 'Price Suitability (P)',   weight: '10%', score: 60, contribution: 6.0 },


        { label: 'Availability Pref. (A)',  weight: '5%',  score: 90, contribution: 4.5 }
      ]
    }
  },


  {
    id: 5,
    name: 'Anjali Desai',
    businessName: 'Anjali Events',
    category: 'Event Services',
    serviceKeywords: ['event', 'planner', 'decorator', 'wedding', 'birthday', 'party', 'catering'],
    location: 'Hubballi',
    serviceArea: ['Hubballi', 'Dharwad', 'Gadag'],
    experience: 6,
    experienceLabel: '6 Years',
    startingPrice: 3000,
    description: 'Full-service event planning and decoration for weddings, corporate events and birthday parties. End-to-end coordination provided.',
    verificationStatus: 'verified',
    isActive: true,
    rating: 4.7,
    totalReviews: 35,
    availableDates: ['2026-12-04', '2026-12-06', '2026-12-08', '2026-12-11', '2026-12-12'],
    availableTimes: ['Afternoon', 'Evening'],
    rankingScore: {
      total: 84.8,
      note: 'Sample score — real values provided by Engine 2 (Sannidhi)',
      breakdown: [
        { label: 'Service Relevance (M)',   weight: '30%', score: 90, contribution: 27.0 },


        { label: 'Customer Feedback (R)',   weight: '25%', score: 94, contribution: 23.5 },


        { label: 'Experience (E)',          weight: '15%', score: 90, contribution: 13.5 },


        { label: 'Location Suitability (L)',weight: '15%', score: 100, contribution: 15.0 },


        { label: 'Price Suitability (P)',   weight: '10%', score: 20, contribution: 2.0 },


        { label: 'Availability Pref. (A)',  weight: '5%',  score: 76, contribution: 3.8 }
      ]
    }
  },


  {
    id: 6,
    name: 'Kavya Rao',
    businessName: 'Kavya Learn Hub',
    category: 'Education',
    serviceKeywords: ['english', 'language', 'communication', 'spoken', 'writing', 'grammar', 'tutor'],
    location: 'Hubballi',
    serviceArea: ['Hubballi'],
    experience: 2,
    experienceLabel: '2 Years',
    startingPrice: 800,
    description: 'English language and communication skills trainer for students and working professionals. Online sessions also available.',
    verificationStatus: 'verified',
    isActive: true,
    rating: 4.3,
    totalReviews: 10,
    availableDates: ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'],
    availableTimes: ['Morning', 'Afternoon', 'Evening'],
    rankingScore: {
      total: 81.5,
      note: 'Sample score — real values provided by Engine 2 (Sannidhi)',
      breakdown: [
        { label: 'Service Relevance (M)',   weight: '30%', score: 80, contribution: 24.0 },


        { label: 'Customer Feedback (R)',   weight: '25%', score: 86, contribution: 21.5 },


        { label: 'Experience (E)',          weight: '15%', score: 40, contribution: 6.0 },


        { label: 'Location Suitability (L)',weight: '15%', score: 100, contribution: 15.0 },


        { label: 'Price Suitability (P)',   weight: '10%', score: 100, contribution: 10.0 },


        { label: 'Availability Pref. (A)',  weight: '5%',  score: 100, contribution: 5.0 }
      ]
    }
  },


  {
    id: 7,
    name: 'Vinay Kulkarni',
    businessName: 'Kulkarni Electricals',
    category: 'Home Services',
    serviceKeywords: ['electrician', 'electrical', 'wiring', 'light', 'switch', 'fan', 'power', 'circuit'],
    location: 'Dharwad',
    serviceArea: ['Dharwad', 'Hubballi'],
    experience: 8,
    experienceLabel: '8 Years',
    startingPrice: 1200,
    description: 'Licensed electrician with 8 years of experience in home wiring, appliance installation, panel upgrades and fault diagnosis.',
    verificationStatus: 'verified',
    isActive: true,
    rating: 4.4,
    totalReviews: 50,
    availableDates: ['2026-12-01', '2026-12-03', '2026-12-07', '2026-12-10', '2026-12-12'],
    availableTimes: ['Morning', 'Afternoon'],
    rankingScore: {
      total: 87.65,
      note: 'Sample score — real values provided by Engine 2 (Sannidhi)',
      breakdown: [
        { label: 'Service Relevance (M)',   weight: '30%', score: 88, contribution: 26.4 },


        { label: 'Customer Feedback (R)',   weight: '25%', score: 88, contribution: 22.0 },


        { label: 'Experience (E)',          weight: '15%', score: 100, contribution: 15.0 },


        { label: 'Location Suitability (L)',weight: '15%', score: 85, contribution: 12.75 },


        { label: 'Price Suitability (P)',   weight: '10%', score: 80, contribution: 8.0 },


        { label: 'Availability Pref. (A)',  weight: '5%',  score: 70, contribution: 3.5 }
      ]
    }
  },


  {
    // pending provider – should not appear in public search
    id: 8,
    name: 'Deepa Hegde',
    businessName: 'Hegde Photo Works',
    category: 'Creative Services',
    serviceKeywords: ['photographer', 'photo', 'video', 'videography', 'reel'],
    location: 'Hubballi',
    serviceArea: ['Hubballi'],
    experience: 1,
    experienceLabel: '1 Year',
    startingPrice: 1500,
    description: 'Freelance photographer and videographer. Newly registered on ServiceMatch.',
    verificationStatus: 'pending',
    isActive: true,
    rating: 0,
    totalReviews: 0,
    availableDates: ['2026-12-01', '2026-12-02'],
    availableTimes: ['Morning'],
    rankingScore: null
  }
];

/** @type {Array}

 Sample users */
const SAMPLE_USERS = [
  {
    id: 101,
    name: 'Priya Sharma',
    email: 'priya@example.com',
    password: 'password123',
    role: 'customer',
    phone: '9876543210'
  },


  {
    id: 201,
    name: 'Ramesh Kumar',
    email: 'ramesh@example.com',
    password: 'password123',
    role: 'provider',
    providerId: 1,
    phone: '9988776655'
  },


  {
    id: 1,
    name: 'Admin User',
    email: 'admin@servicematch.com',
    password: 'admin123',
    role: 'admin',
    phone: '0000000000'
  }
];

/** @type {Array}

 Sample service requests */
const SAMPLE_REQUESTS = [
  {
    id: 1,
    customerId: 101,
    customerName: 'Priya Sharma',
    providerId: 1,
    providerName: 'Ramesh Kumar',
    service: 'Pipe Repair',
    preferredDate: '2026-12-05',
    preferredTime: 'Morning',
    location: 'Hubballi',
    serviceMode: 'On-site',
    description: 'Kitchen tap is leaking and needs immediate repair.',
    status: 'pending',
    submittedOn: '2026-11-25',
    hasReview: false
  },


  {
    id: 2,
    customerId: 101,
    customerName: 'Priya Sharma',
    providerId: 2,
    providerName: 'Suresh Patil',
    service: 'Mathematics Tutoring',
    preferredDate: '2026-11-20',
    preferredTime: 'Afternoon',
    location: 'Dharwad',
    serviceMode: 'On-site',
    description: 'Need 10 sessions of class 12 maths coaching for board exam preparation.',
    status: 'completed',
    submittedOn: '2026-11-01',
    hasReview: false
  },


  {
    id: 3,
    customerId: 101,
    customerName: 'Priya Sharma',
    providerId: 3,
    providerName: 'Mahesh Sharma',
    service: 'Laptop Repair',
    preferredDate: '2026-12-02',
    preferredTime: 'Evening',
    location: 'Hubballi',
    serviceMode: 'On-site',
    description: 'Laptop screen is cracked. Need replacement.',
    status: 'accepted',
    submittedOn: '2026-11-24',
    hasReview: false
  },


  {
    id: 4,
    customerId: 102,
    customerName: 'Rohit Desi',
    providerId: 1,
    providerName: 'Ramesh Kumar',
    service: 'Bathroom Plumbing',
    preferredDate: '2026-12-06',
    preferredTime: 'Afternoon',
    location: 'Hubballi',
    serviceMode: 'On-site',
    description: 'Complete bathroom plumbing overhaul for new flat.',
    status: 'pending',
    submittedOn: '2026-11-26',
    hasReview: false
  }
];

/** @type {Array}

 Sample activity logs */
const SAMPLE_ADMIN_LOGS = [
  { id: 1, action: 'Provider Verified',  target: 'Ramesh Kumar (ID: 1)',   adminName: 'Admin User', timestamp: '2026-11-10 10:30' },


  { id: 2, action: 'Provider Verified',  target: 'Suresh Patil (ID: 2)',   adminName: 'Admin User', timestamp: '2026-11-10 10:45' },


  { id: 3, action: 'Provider Verified',  target: 'Mahesh Sharma (ID: 3)',  adminName: 'Admin User', timestamp: '2026-11-11 09:15' },


  { id: 4, action: 'Provider Verified',  target: 'Priya Nair (ID: 4)',     adminName: 'Admin User', timestamp: '2026-11-12 14:00' },


  { id: 5, action: 'Provider Verified',  target: 'Anjali Desai (ID: 5)',   adminName: 'Admin User', timestamp: '2026-11-13 11:30' },


  { id: 6, action: 'Provider Verified',  target: 'Kavya Rao (ID: 6)',      adminName: 'Admin User', timestamp: '2026-11-14 10:00' },


  { id: 7, action: 'Provider Verified',  target: 'Vinay Kulkarni (ID: 7)', adminName: 'Admin User', timestamp: '2026-11-15 09:30' },


  { id: 8, action: 'Review Reported',    target: 'Review ID: 5',           adminName: 'Admin User', timestamp: '2026-11-20 16:00' }
];

/* ----------------------------------------------------------
   SECTION 3: INTERNAL HTTP HELPERS
   ---------------------------------------------------------- */
/**
 * sendGetRequest
 * Sends an HTTP GET request to the backend.
 * @param {string}

 endpoint - path after the base URL
 * @returns {Promise<any>}

 - parsed JSON response
 */
async function sendGetRequest(endpoint) {
  const url = API_BASE_URL + endpoint;
  const user = getSessionUser(); // from auth.js
  const headers = { 'Content-Type': 'application/json' };

  if (user && user.token) {
    headers['Authorization'] = 'Bearer ' + user.token;
  }

  const response = await fetch(url, {
    method: 'GET',
    headers
  });

  if (!response.ok) {
    throw new Error('GET ' + endpoint + ' failed: ' + response.status);
  }

  return response.json();
}


/**
 * sendPostRequest
 * Sends an HTTP POST request with a JSON body.
 * @param {string}

 endpoint
 * @param {object}

 data - object to send as JSON
 * @returns {Promise<any>}


 */
async function sendPostRequest(endpoint, data) {
  const url = API_BASE_URL + endpoint;
  const user = getSessionUser();
  const headers = { 'Content-Type': 'application/json' };

  if (user && user.token) {
    headers['Authorization'] = 'Bearer ' + user.token;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({
      message: response.statusText
    }));
    throw new Error(err.message || 'POST ' + endpoint + ' failed');
  }

  return response.json();
}


/**
 * sendPatchRequest
 * Sends an HTTP PATCH request to update a resource.
 */
async function sendPatchRequest(endpoint, data) {
  const url = API_BASE_URL + endpoint;
  const user = getSessionUser();
  const headers = { 'Content-Type': 'application/json' };

  if (user && user.token) {
    headers['Authorization'] = 'Bearer ' + user.token;
  }

  const response = await fetch(url, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({
      message: response.statusText
    }));
    throw new Error(err.message || 'PATCH ' + endpoint + ' failed');
  }

  return response.json();
}



/* ----------------------------------------------------------
   SECTION 3: INTERNAL HELPERS (Sample-mode persistence)
   ---------------------------------------------------------- */
// Provider persistence helpers (sample mode)
function getStoredSampleProviders() {
  const key = 'sm_sample_providers';
  const data = localStorage.getItem(key);

  if (data) {
    try {
      return JSON.parse(data);
    } catch (_) {}
  }

  // initialise storage with sample data
  localStorage.setItem(key, JSON.stringify(SAMPLE_PROVIDERS));
  return SAMPLE_PROVIDERS.slice();
}

function saveStoredSampleProviders(providers) {
  localStorage.setItem('sm_sample_providers', JSON.stringify(providers));
}

// Request persistence helpers (sample mode)
function getStoredSampleRequests() {
  const key = 'sm_sample_requests';
  const data = localStorage.getItem(key);

  if (data) {
    try {
      return JSON.parse(data);
    } catch (_) {}
  }

  localStorage.setItem(key, JSON.stringify(SAMPLE_REQUESTS));
  return SAMPLE_REQUESTS.slice();
}


function saveStoredSampleRequests(requests) {
  localStorage.setItem('sm_sample_requests', JSON.stringify(requests));
}


// Activity log persistence
function getStoredActivityLogs() {
  const key = 'sm_activity_logs';
  const data = localStorage.getItem(key);

  if (data) {
    try {
      return JSON.parse(data);
    } catch (_) {}
  }

  const empty = [];
  localStorage.setItem(key, JSON.stringify(empty));
  return empty;
}


function saveStoredActivityLogs(logs) {
  localStorage.setItem('sm_activity_logs', JSON.stringify(logs));
}


// Report persistence
function getStoredReports() {
  const key = 'sm_reports';
  const data = localStorage.getItem(key);

  if (data) {
    try {
      return JSON.parse(data);
    } catch (_) {}
  }

  const empty = [];
  localStorage.setItem(key, JSON.stringify(empty));
  return empty;
}


function saveStoredReports(reports) {
  localStorage.setItem('sm_reports', JSON.stringify(reports));
}





// User persistence helpers (sample mode)
function getStoredSampleUsers() {
  const key = 'sm_sample_users';
  const data = localStorage.getItem(key);

  if (data) {
    try {
      return JSON.parse(data);
    } catch (_) {}
  }

  // initialise with SAMPLE_USERS
  localStorage.setItem(key, JSON.stringify(SAMPLE_USERS));
  return SAMPLE_USERS.slice();
}


function saveStoredSampleUsers(users) {
  localStorage.setItem('sm_sample_users', JSON.stringify(users));
}



// Register a new user (customer or provider)
async function registerUser(data) {
  if (SAMPLE_MODE) {
    // Basic validation
    if (!data.email || !data.password || !data.role) {
      throw new Error('Missing required fields: email, password, and role');
    }

    const emailNorm = data.email.trim().toLowerCase();
    const users = getStoredSampleUsers();
    const duplicate = users.find(
      u => (u.email || '').trim().toLowerCase() === emailNorm
    );

    if (duplicate) {
      throw new Error('Email already registered');
    }

    // Generate unique ID
    const newId = (users.reduce((max, u) => Math.max(max, u.id), 0) || 0) + 1;

    const newUser = {
      id: newId,
      name: data.name || '',
      email: emailNorm,
      password: data.password,
      role: data.role,
      phone: data.phone || ''
    };

    // Provider specific handling
    if (data.role === 'provider') {
      // Create provider profile
      const providers = getStoredSampleProviders();
      const newProvId = (providers.reduce((max, p) => Math.max(max, p.id), 0) || 0) + 1;
      const categoriesList = Array.isArray(data.categories) && data.categories.length > 0
        ? data.categories.map(c => String(c).trim()).filter(Boolean)
        : (data.category ? [String(data.category).trim()] : []);

      const providerObj = {
        id: newProvId,
        name: data.name || '',
        businessName: data.business || '',
        category: categoriesList[0] || '',
        categories: categoriesList,
        serviceKeywords: [],
        location: data.location || '',
        serviceArea: [data.location || ''],
        experience: data.experience || 0,
        experienceLabel: `${data.experience || 0} Years`,
        startingPrice: data.price || 0,
        description: data.description || '',
        verificationStatus: 'pending',
        isActive: true,
        rating: 0,
        totalReviews: 0,
        availableDates: data.availableDates || [],
        availableTimes: data.availableTimes || [],
        rankingScore: null
      };

      providers.push(providerObj);
      saveStoredSampleProviders(providers);

      // Link providerId in login account
      newUser.providerId = newProvId;
    }

    users.push(newUser);
    saveStoredSampleUsers(users);
    return newUser;
  } else {
    return await sendPostRequest('/register', data);
  }
}



// Expose globally
window.registerUser = registerUser;


// Review persistence helpers (sample mode)
function getStoredReviews() {
  const key = 'sm_reviews';
  const data = localStorage.getItem(key);

  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      throw new Error('Failed to parse stored reviews: ' + e.message);
    }
  }

  const empty = [];
  localStorage.setItem(key, JSON.stringify(empty));
  return empty;
}


function saveStoredReviews(reviews) {
  localStorage.setItem('sm_reviews', JSON.stringify(reviews));
}



/** Get all reports for admin dashboard */
async function getReports() {
  if (SAMPLE_MODE) {
    return getStoredReports();
  }

  return sendGetRequest('/reports');
}



/** Update provider active status (suspend/reactivate) */
async function updateProviderStatus(providerId, isActive) {
  if (SAMPLE_MODE) {
    const providers = getStoredSampleProviders();
    const idx = providers.findIndex(p => String(p.id) === String(providerId));

    if (idx === -1) {
      throw new Error('Provider not found');
    }

    providers[idx].isActive = isActive;
    saveStoredSampleProviders(providers);

    // Log activity
    const logs = getStoredActivityLogs();
    logs.push({
      action: isActive ? 'Provider reactivated' : 'Provider suspended',
      target: `${providers[idx].name} (ID: ${providerId})`,
      timestamp: new Date().toISOString()
    });

    saveStoredActivityLogs(logs);
    return providers[idx];
  } else {
    return await sendPatchRequest(`/providers/${providerId}`, {
      isActive
    });
  }
}

/** Update provider verification status ('verified' | 'rejected') – admin side (FR9) */
async function updateProviderVerification(providerId, verificationStatus) {
  if (verificationStatus !== 'verified' && verificationStatus !== 'rejected') {
    throw new Error('Invalid verification status');
  }

  if (SAMPLE_MODE) {
    const providers = getStoredSampleProviders();
    const idx = providers.findIndex(p => String(p.id) === String(providerId));

    if (idx === -1) {
      throw new Error('Provider not found');
    }

    providers[idx].verificationStatus = verificationStatus;
    saveStoredSampleProviders(providers);

    // Log activity
    const logs = getStoredActivityLogs();
    logs.push({
      action: verificationStatus === 'verified'
        ? 'Provider Verified'
        : 'Provider Verification Rejected',
      target: `${providers[idx].name} (ID: ${providerId})`,
      timestamp: new Date().toISOString()
    });

    saveStoredActivityLogs(logs);
    return providers[idx];
  } else {
    return await sendPatchRequest(`/providers/${providerId}/verification`, {
      verificationStatus
    });
  }
}



/** Submit a report (review or provider) */
async function submitReport(report) {
  // report = { type: 'review'|'provider', targetId, reason, reporterId }

  if (SAMPLE_MODE) {
    const reports = getStoredReports();

    const exists = reports.some(r =>
      r.type === report.type &&
      r.targetId === report.targetId &&
      r.reporterId === report.reporterId &&
      r.reason === report.reason
    );

    if (exists) {
      throw new Error('Duplicate report');
    }

    const users = getStoredSampleUsers();
    const reporterUser = users.find(u => String(u.id) === String(report.reporterId));
    const reporterLabel =
      report.reporter ||
      (reporterUser ? `${reporterUser.name} (ID: ${reporterUser.id})` : `User #${report.reporterId}`);

    const newReport = Object.assign(
      {
        id: Date.now(),
        status: 'pending',
        reporter: reporterLabel,
        createdAt: new Date().toISOString()
      },
      report
    );

    reports.push(newReport);
    saveStoredReports(reports);
    return newReport;
  } else {
    return await sendPostRequest('/reports', report);
  }
}



/** Resolve (dismiss or removeContent) a report – admin side */
async function resolveReport(reportId, action) {
  if (SAMPLE_MODE) {
    const reports = getStoredReports();
    const idx = reports.findIndex(r => String(r.id) === String(reportId));

    if (idx === -1) {
      throw new Error('Report not found');
    }

    const report = reports[idx];

    // ---------- Dismiss ----------
    if (action === 'dismiss') {
      reports.splice(idx, 1);
      saveStoredReports(reports);

      const logs = getStoredActivityLogs();
      logs.push({
        action: 'Report dismissed',
        target: `${report.type} ID ${report.targetId}`,
        timestamp: new Date().toISOString()
      });

      saveStoredActivityLogs(logs);
      return report;
    }

    // ---------- Remove Content ----------
    if (action === 'removeContent') {
      let contentRemoved = false;

      // Provider removal
      if (report.type === 'provider') {
        const providers = getStoredSampleProviders();
        const pIdx = providers.findIndex(
          p => String(p.id) === String(report.targetId)
        );

        if (pIdx !== -1) {
          providers[pIdx].isActive = false;
          saveStoredSampleProviders(providers);
          contentRemoved = true;
        }
      }

      // Review removal
      if (report.type === 'review') {
        const requests = getStoredSampleRequests();
        const rIdx = requests.findIndex(
          r => String(r.id) === String(report.targetId)
        );

        if (rIdx !== -1) {
          const req = requests[rIdx];

          if (req.hasReview) {
            const providerId = req.providerId;
            const ratingValue = Number(req.rating);

            // Update provider aggregate rating and review count
            const providers = getStoredSampleProviders();
            const provIdx = providers.findIndex(p => p.id === providerId);

            if (provIdx !== -1) {
              const provider = providers[provIdx];
              const oldCount = Number(provider.totalReviews) || 0;
              const oldRating = Number(provider.rating) || 0;

              if (oldCount > 0) {
                const newCount = oldCount - 1;
                const newRating = newCount > 0
                  ? ((oldRating * oldCount - ratingValue) / newCount).toFixed(2)
                  : 0;

                provider.totalReviews = newCount;
                provider.rating = Number(newRating);
                saveStoredSampleProviders(providers);
              }
            }

            // Clear review data on the request
            req.hasReview = false;
            req.rating = null;
            req.comment = '';
            saveStoredSampleRequests(requests);
            contentRemoved = true;
          }
        }
      }

      if (!contentRemoved) {
        throw new Error('Content removal failed or nothing to remove');
      }

      // Remove the report after successful content removal
      reports.splice(idx, 1);
      saveStoredReports(reports);

      const logs = getStoredActivityLogs();
      logs.push({
        action: 'Content removed',
        target: `${report.type} ID ${report.targetId}`,
        timestamp: new Date().toISOString()
      });

      saveStoredActivityLogs(logs);
      return report;
    }

    throw new Error('Unsupported report action');
  } else {
    return await sendPatchRequest(`/reports/${reportId}`, { action });
  }
}



/** Get verified providers (FR9) */
async function getVerifiedProviders() {
  if (SAMPLE_MODE) {
    const providers = getStoredSampleProviders();
    return providers.filter(
      p => p.verificationStatus === 'verified' && p.isActive
    );
  } else {
    return await sendGetRequest('/providers/verified');
  }
}



function getProviderCategories(provider) {
  if (Array.isArray(provider.categories) && provider.categories.length > 0) {
    return provider.categories;
  }
  return provider.category ? [provider.category] : [];
}

function getProviderAvailabilitySlots(provider) {
  if (Array.isArray(provider.availableSlots)) {
    return provider.availableSlots;
  }
  const dates = Array.isArray(provider.availableDates) ? provider.availableDates : [];
  const times = Array.isArray(provider.availableTimes) ? provider.availableTimes : [];
  const slots = [];
  if (times.length > 0) {
    dates.forEach(date => {
      times.forEach(time => slots.push({ date, time }));
    });
  } else {
    dates.forEach(date => slots.push({ date, time: '' }));
  }
  return slots;
}

function isSlotBooked(providerId, date, time, requests) {
  return requests.some(r =>
    r.status === 'accepted' &&
    String(r.providerId) === String(providerId) &&
    r.preferredDate === date &&
    (!time || r.preferredTime === time)
  );
}

/** Search providers (SAMPLE_MODE filters locally) */
async function searchProviders(filters) {
  if (SAMPLE_MODE) {
    const verified = await getVerifiedProviders();
    const requests = getStoredSampleRequests();

    const filtered = verified.filter(provider => {
      const matchesCategory =
        !filters.category || getProviderCategories(provider).includes(filters.category);

      const matchesLocation =
        !filters.location ||
        provider.location.toLowerCase().includes(filters.location.trim().toLowerCase()) ||
        provider.serviceArea.some(area =>
          area.toLowerCase().includes(filters.location.trim().toLowerCase())
        );

      const matchesBudget =
        !filters.budget || provider.startingPrice <= Number(filters.budget);

      // FR12: check provider availability per date/time and exclude slots with accepted bookings
      let matchesAvailability = true;
      if (filters.date || filters.time) {
        const slots = getProviderAvailabilitySlots(provider);
        matchesAvailability = slots.some(slot => {
          const dateOk = !filters.date || slot.date === filters.date;
          const timeOk = !filters.time || slot.time === filters.time;
          if (!dateOk || !timeOk) return false;
          if (filters.date) {
            return !isSlotBooked(provider.id, slot.date, filters.time || slot.time, requests);
          }
          return true;
        });
      }

      const kw = filters.keyword ? filters.keyword.trim().toLowerCase() : '';

      const matchesKeyword =
        !kw ||
        provider.name.toLowerCase().includes(kw) ||
        provider.businessName.toLowerCase().includes(kw) ||
        provider.description.toLowerCase().includes(kw) ||
        provider.serviceKeywords.some(tag => tag.toLowerCase().includes(kw));

      return matchesCategory &&
        matchesLocation &&
        matchesBudget &&
        matchesAvailability &&
        matchesKeyword;
    });

    // Sort by rankingScore.total descending
    return filtered.sort((a, b) => {
      const scoreA = a.rankingScore ? a.rankingScore.total : 0;
      const scoreB = b.rankingScore ? b.rankingScore.total : 0;
      return scoreB - scoreA;
    });
  } else {
    return sendPostRequest('/providers/search', filters);
  }
}



/** Get all providers for admin dashboard (persisted) */
async function getAllProvidersForAdmin() {
  if (SAMPLE_MODE) {
    return getStoredSampleProviders();
  } else {
    return await sendGetRequest('/admin/providers');
  }
}



/** Get all service requests for admin dashboard (persisted) */
async function getAllRequestsForAdmin() {
  if (SAMPLE_MODE) {
    return getStoredSampleRequests();
  } else {
    return await sendGetRequest('/admin/requests');
  }
}



/**
 * Get all service requests belonging to a specific customer.
 * Used by the Customer Dashboard (FR20).
 *
 * @param {number|string}

 customerId – the ID of the logged‑in customer
 * @returns {Promise<Array>}

 – array of request objects for that customer
 */
async function getCustomerRequests(customerId) {
  if (SAMPLE_MODE) {
    const all = getStoredSampleRequests();
    return all.filter(r => String(r.customerId) === String(customerId));
  } else {
    return await sendGetRequest(`/customers/${customerId}/requests`);
  }
}

/** Get a single provider profile by ID */
async function getProviderById(providerId) {
  if (SAMPLE_MODE) {
    const providers = getStoredSampleProviders();
    return providers.find(p => String(p.id) === String(providerId)) || null;
  } else {
    return await sendGetRequest(`/providers/${providerId}`);
  }
}

/** Submit a new service request (FR19) */
async function submitServiceRequest(requestData) {
  if (SAMPLE_MODE) {
    const requests = getStoredSampleRequests();
    let providerId = requestData.providerId || null;

    if (!providerId && requestData.providerName) {
      const nameNorm = requestData.providerName.trim().toLowerCase();
      const providers = getStoredSampleProviders();
      const matched = providers.find(
        p =>
          (p.name || '').trim().toLowerCase() === nameNorm ||
          (p.businessName || '').trim().toLowerCase() === nameNorm
      );
      if (matched) {
        providerId = matched.id;
      }
    }

    const newId =
      (requests.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) || 0) + 1;

    const newRequest = {
      id: newId,
      customerId: requestData.customerId,
      customerName: requestData.customerName,
      providerId,
      providerName: requestData.providerName,
      service: requestData.service,
      preferredDate: requestData.preferredDate,
      preferredTime: requestData.preferredTime,
      location: requestData.location,
      serviceMode: requestData.serviceMode,
      description: requestData.description,
      status: 'pending',
      submittedOn: new Date().toISOString().split('T')[0],
      hasReview: false
    };

    requests.push(newRequest);
    saveStoredSampleRequests(requests);
    return newRequest;
  } else {
    return await sendPostRequest('/requests', requestData);
  }
}

/** Get all service requests belonging to a specific provider (FR20) */
async function getProviderRequests(providerId) {
  if (SAMPLE_MODE) {
    const all = getStoredSampleRequests();
    return all.filter(r => String(r.providerId) === String(providerId));
  } else {
    return await sendGetRequest(`/providers/${providerId}/requests`);
  }
}

/** Update the status of a service request (accepted/rejected/completed) (FR21) */
async function updateRequestStatus(requestId, status) {
  if (SAMPLE_MODE) {
    const requests = getStoredSampleRequests();
    const idx = requests.findIndex(r => String(r.id) === String(requestId));
    if (idx === -1) {
      throw new Error('Request not found');
    }

    // FR21: Reject overlapping accepted bookings for the same provider, date, and time slot
    if (status === 'accepted') {
      const target = requests[idx];
      const conflict = requests.find(r =>
        String(r.id) !== String(target.id) &&
        r.status === 'accepted' &&
        String(r.providerId) === String(target.providerId) &&
        r.preferredDate === target.preferredDate &&
        r.preferredTime === target.preferredTime
      );
      if (conflict) {
        throw new Error(
          `Cannot accept request: you already have an accepted booking on ${target.preferredDate} (${target.preferredTime}).`
        );
      }
    }

    requests[idx].status = status;
    saveStoredSampleRequests(requests);
    return requests[idx];
  } else {
    return await sendPatchRequest(`/requests/${requestId}`, { status });
  }
}



/**
 * Submit a review for a completed request.
 * Updates provider aggregate rating and request review flags.
 */
async function submitReview({ requestId, providerId, customerId, rating, comment }) {
  if (SAMPLE_MODE) {
    // Load current data from localStorage
    const requests = getStoredSampleRequests();
    const providers = getStoredSampleProviders();
    const reviews = getStoredReviews();

    // Validate request existence
    const reqIdx = requests.findIndex(r => String(r.id) === String(requestId));
    if (reqIdx === -1) throw new Error('Request not found');
    const req = requests[reqIdx];
    if (req.status !== 'completed') throw new Error('Can only review completed requests');
    if (req.hasReview) throw new Error('Request already has a review');

    // Update request with review info
    req.hasReview = true;
    req.rating = rating;
    req.comment = comment;
    saveStoredSampleRequests(requests);

    // Store review record
    const newReview = {
      id: Date.now(),
      requestId,
      providerId,
      customerId,
      rating,
      comment,
      createdAt: new Date().toISOString()
    };
    reviews.push(newReview);
    saveStoredReviews(reviews);

    // Update provider aggregates
    const provIdx = providers.findIndex(p => p.id === providerId);
    if (provIdx !== -1) {
      const provider = providers[provIdx];
      const oldTotal = provider.totalReviews || 0;
      const oldRating = provider.rating || 0;
      provider.totalReviews = oldTotal + 1;
      provider.rating = Number((((oldRating * oldTotal) + rating) / provider.totalReviews).toFixed(2));
      saveStoredSampleProviders(providers);
    }

    return newReview;
  }

  // Real backend call (when SAMPLE_MODE is false)
  return await sendPostRequest('/reviews', {
    requestId,
    providerId,
    customerId,
    rating,
    comment
  });
}



// Expose globally for customer.js
window.submitReview = submitReview;

/** Get activity logs */
async function getActivityLogs() {
  if (SAMPLE_MODE) {
    return getStoredActivityLogs();
  } else {
    return await sendGetRequest('/admin/activity-logs');
  }
}



/**
 * Authenticate a user using sample credentials or the real backend.
 */
async function loginUser(email, password, role) {
  if (SAMPLE_MODE) {
    // Normalize email for case‑insensitive lookup
    const emailNorm = email.trim().toLowerCase();
    const stored = getStoredSampleUsers();
    let user = stored.find(u =>
      (u.email || '').trim().toLowerCase() === emailNorm &&
      u.password === password &&
      u.role === role
    );
    if (!user) {
      user = SAMPLE_USERS.find(u =>
        u.email && u.email.trim().toLowerCase() === emailNorm &&
        u.password === password &&
        u.role === role
      );
    }

    if (!user) {
      throw new Error('Invalid email, password, or role');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      providerId: user.providerId || null,
      token: 'sample-token'
    };
  }

  return await sendPostRequest('/login', { email, password, role });
}

/** Update customer account info (FR4) */
async function updateCustomerAccount(userId, updates) {
  if (SAMPLE_MODE) {
    const users = getStoredSampleUsers();
    const idx = users.findIndex(u => String(u.id) === String(userId));
    if (idx === -1) {
      throw new Error('Account not found');
    }

    const emailNorm = (updates.email || '').trim().toLowerCase();
    const duplicate = users.find(
      u => String(u.id) !== String(userId) && (u.email || '').trim().toLowerCase() === emailNorm
    );
    if (duplicate) {
      throw new Error('Email is already in use by another account');
    }

    const user = users[idx];
    if (updates.newPassword) {
      if (!updates.oldPassword || user.password !== updates.oldPassword) {
        throw new Error('Current password is incorrect');
      }
      user.password = updates.newPassword;
    }

    if (updates.name) user.name = updates.name.trim();
    if (emailNorm) user.email = emailNorm;
    user.phone = (updates.phone || '').trim();

    saveStoredSampleUsers(users);
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      providerId: user.providerId || null
    };
  } else {
    return await sendPatchRequest(`/customers/${userId}`, updates);
  }
}

/** Update provider profile details (FR7, FR27; verificationStatus & rating remain read-only) */
async function updateProviderProfile(providerId, updates) {
  const experience = Number(updates.experience);
  const startingPrice = Number(updates.startingPrice);
  if (!Number.isFinite(experience) || experience < 0) {
    throw new Error('Experience must be 0 or greater.');
  }
  if (!Number.isFinite(startingPrice) || startingPrice < 0) {
    throw new Error('Starting price cannot be negative (FR27).');
  }

  if (SAMPLE_MODE) {
    const providers = getStoredSampleProviders();
    const idx = providers.findIndex(p => String(p.id) === String(providerId));
    if (idx === -1) {
      throw new Error('Provider profile not found');
    }

    const p = providers[idx];
    const nextLocation = (updates.location || '').trim();
    p.businessName = (updates.businessName || '').trim();
    p.experience = experience;
    p.experienceLabel = `${experience} ${experience === 1 ? 'Year' : 'Years'}`;
    p.startingPrice = startingPrice;
    p.location = nextLocation;
    p.description = (updates.description || '').trim();

    if (nextLocation) {
      const existingAreas = Array.isArray(p.serviceArea) ? p.serviceArea.filter(Boolean) : [];
      if (!existingAreas.some(a => a.toLowerCase() === nextLocation.toLowerCase())) {
        p.serviceArea = [nextLocation].concat(existingAreas);
      }
    }

    saveStoredSampleProviders(providers);
    return p;
  } else {
    return await sendPatchRequest(`/providers/${providerId}`, {
      businessName: updates.businessName,
      experience,
      startingPrice,
      location: updates.location,
      description: updates.description
    });
  }
}

/** Update provider availability slots per date & time (FR8) */
async function updateProviderAvailability(providerId, slots) {
  const normalizedSlots = Array.isArray(slots)
    ? slots
        .map(s => ({ date: String(s.date || '').trim(), time: String(s.time || '').trim() }))
        .filter(s => s.date && s.time)
    : [];

  if (SAMPLE_MODE) {
    const providers = getStoredSampleProviders();
    const idx = providers.findIndex(p => String(p.id) === String(providerId));
    if (idx === -1) {
      throw new Error('Provider profile not found');
    }

    const p = providers[idx];
    p.availableSlots = normalizedSlots;
    p.availableDates = Array.from(new Set(normalizedSlots.map(s => s.date))).sort();
    p.availableTimes = Array.from(new Set(normalizedSlots.map(s => s.time)));

    saveStoredSampleProviders(providers);
    return p;
  } else {
    return await sendPatchRequest(`/providers/${providerId}/availability`, {
      slots: normalizedSlots
    });
  }
}

/* ----------------------------------------------------------
   SECTION 4: CATEGORY MANAGEMENT (Admin & Public)
   ---------------------------------------------------------- */
const SAMPLE_CATEGORIES = [
  { id: 1, name: 'Home Services',      description: 'Plumbers, electricians, cleaners and other home maintenance professionals.', isActive: true },
  { id: 2, name: 'Education',          description: 'Tutors, coaching centres and learning professionals for all subjects.', isActive: true },
  { id: 3, name: 'Creative Services',  description: 'Photographers, graphic designers, illustrators and creative artists.', isActive: true },
  { id: 4, name: 'Technical Services', description: 'IT support, laptop repair, software and networking professionals.', isActive: true },
  { id: 5, name: 'Event Services',     description: 'Event planners, decorators, caterers and coordinators.', isActive: true }
];

function getStoredCategories() {
  const key = 'sm_categories';
  const data = localStorage.getItem(key);

  if (data) {
    try {
      return JSON.parse(data);
    } catch (_) {}
  }

  localStorage.setItem(key, JSON.stringify(SAMPLE_CATEGORIES));
  return SAMPLE_CATEGORIES.slice();
}

function saveStoredCategories(categories) {
  localStorage.setItem('sm_categories', JSON.stringify(categories));
}

/** Get all categories (active & inactive) for admin dashboard */
async function getAllCategoriesForAdmin() {
  if (SAMPLE_MODE) {
    return getStoredCategories();
  } else {
    return await sendGetRequest('/admin/categories');
  }
}

/** Get active categories only (for search & registration) */
async function getActiveCategories() {
  if (SAMPLE_MODE) {
    return getStoredCategories().filter(c => c.isActive);
  } else {
    return await sendGetRequest('/categories');
  }
}

/** Add a new category (admin) */
async function addCategory(categoryData) {
  const name = (categoryData.name || '').trim();
  const description = (categoryData.description || '').trim();

  if (!name) {
    throw new Error('Category name is required');
  }

  if (SAMPLE_MODE) {
    const categories = getStoredCategories();
    const duplicate = categories.some(
      c => (c.name || '').trim().toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      throw new Error('Category already exists');
    }

    const newId =
      (categories.reduce((max, c) => Math.max(max, Number(c.id) || 0), 0) || 0) + 1;

    const newCategory = {
      id: newId,
      name,
      description,
      isActive: true
    };

    categories.push(newCategory);
    saveStoredCategories(categories);

    const logs = getStoredActivityLogs();
    logs.push({
      action: 'Category Added',
      target: `${name} (ID: ${newId})`,
      timestamp: new Date().toISOString()
    });
    saveStoredActivityLogs(logs);

    return newCategory;
  } else {
    return await sendPostRequest('/admin/categories', { name, description });
  }
}

/** Edit an existing category's name/description (admin) */
async function updateCategory(categoryId, updates) {
  const name = (updates.name || '').trim();
  const description = (updates.description || '').trim();

  if (!name) {
    throw new Error('Category name is required');
  }

  if (SAMPLE_MODE) {
    const categories = getStoredCategories();
    const idx = categories.findIndex(c => String(c.id) === String(categoryId));

    if (idx === -1) {
      throw new Error('Category not found');
    }

    const duplicate = categories.some(
      c =>
        String(c.id) !== String(categoryId) &&
        (c.name || '').trim().toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      throw new Error('Another category with this name already exists');
    }

    const oldName = categories[idx].name;
    categories[idx].name = name;
    categories[idx].description = description;
    saveStoredCategories(categories);

    // Keep existing sample providers aligned if category was renamed
    if (oldName !== name) {
      const providers = getStoredSampleProviders();
      let changed = false;
      providers.forEach(p => {
        if (p.category === oldName) {
          p.category = name;
          changed = true;
        }
      });
      if (changed) {
        saveStoredSampleProviders(providers);
      }
    }

    const logs = getStoredActivityLogs();
    logs.push({
      action: 'Category Updated',
      target: `${name} (ID: ${categoryId})`,
      timestamp: new Date().toISOString()
    });
    saveStoredActivityLogs(logs);

    return categories[idx];
  } else {
    return await sendPatchRequest(`/admin/categories/${categoryId}`, { name, description });
  }
}

/** Activate or deactivate a category (admin) */
async function updateCategoryStatus(categoryId, isActive) {
  if (SAMPLE_MODE) {
    const categories = getStoredCategories();
    const idx = categories.findIndex(c => String(c.id) === String(categoryId));

    if (idx === -1) {
      throw new Error('Category not found');
    }

    categories[idx].isActive = Boolean(isActive);
    saveStoredCategories(categories);

    const logs = getStoredActivityLogs();
    logs.push({
      action: isActive ? 'Category Activated' : 'Category Deactivated',
      target: `${categories[idx].name} (ID: ${categoryId})`,
      timestamp: new Date().toISOString()
    });
    saveStoredActivityLogs(logs);

    return categories[idx];
  } else {
    return await sendPatchRequest(`/admin/categories/${categoryId}/status`, { isActive });
  }
}


// End of repaired api.js

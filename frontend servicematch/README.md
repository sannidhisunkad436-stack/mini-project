# ServiceMatch – Frontend (Engine 3: Interface & Access)

Multi-category local service discovery and ranking system built for the **BCA Mini Project (2026–2027)** at KLE Technological University, Hubballi.

- **Engine 3 Owner:** Shrusti N Koudi (Interface & Access)
- **Technology Stack:** Plain HTML5, CSS3, and Vanilla JavaScript

## Folder Structure

- `index.html` — Public landing page, multi-filter provider search, category browser, provider details modal, and login/registration modals
- `css/style.css` — Responsive Teal & Mint stylesheet (`:root` variables, Flexbox, Grid, and `@media` breakpoints)
- `js/api.js` — Dual-mode API layer (`SAMPLE_MODE = true` uses `localStorage`; `SAMPLE_MODE = false` connects to Engine 1 & Engine 2 REST endpoints via `fetch`)
- `js/auth.js` — Session management (`localStorage` key `sm_session`) and role-based access guards (`requireRole`)
- `js/script.js` — Search validation, active category syncing, provider result cards, score breakdown toggle, and auth handlers
- `js/customer.js` — Customer dashboard logic (track requests, submit new requests, completed-only 1–5 star reviews, report reviews, account settings)
- `js/provider.js` — Provider dashboard logic (accept/reject/complete requests with overlap checks, profile editing, date & time-slot availability)
- `js/admin.js` — Admin dashboard logic (overview KPIs, verify/reject/suspend providers, manage categories, moderate reports, activity logs)
- `pages/customer-dashboard.html` — Customer role workspace
- `pages/provider-dashboard.html` — Service provider role workspace
- `pages/admin.html` — Administrator control panel

## Running Locally

Open `index.html` directly in a browser (or via VS Code Live Server).

- **Customer Demo:** `priya@example.com` / `password123`
- **Provider Demo:** `ramesh@example.com` / `password123`
- **Admin Demo:** `admin@servicematch.com` / `admin123`

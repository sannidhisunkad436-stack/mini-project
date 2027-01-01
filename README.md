# ServiceMatch

A multi-category local service discovery, ranking, and booking platform built for the **BCA Mini Project (2026–2027)** at **KLE Technological University, Hubballi**.

ServiceMatch connects customers with verified local service providers using a transparent weighted ranking algorithm (`MaxHeap` top-$K$ selection) backed by a Java Spring Boot REST API and PostgreSQL database.

---

## Technology Stack

- **Frontend:** Plain HTML5, CSS3, and Vanilla JavaScript (`frontend servicematch/`)
- **Backend:** Java 21, Spring Boot `4.2.0`, Spring Web MVC, Spring JDBC (`JdbcTemplate`)
- **Database:** PostgreSQL (`servicematch_db`)
- **Security:** JWT (`jjwt 0.12.6`) + `BCryptPasswordEncoder` (`spring-security-crypto`)
- **Build & Test:** Maven Wrapper (`mvnw.cmd`), JUnit 5, Spring Boot Test

---

## Project Structure

```text
e:\Mini_Project
├── frontend servicematch/
│   ├── index.html                      # Public landing page, multi-filter search, provider details & auth modals
│   ├── css/style.css                   # Responsive stylesheet
│   ├── images/                         # Category icons & hero assets
│   ├── js/
│   │   ├── api.js                      # REST API client (DEMO_MODE = false -> http://localhost:8080/api)
│   │   ├── auth.js                     # JWT session management (localStorage) & role guards
│   │   ├── script.js                   # Search, score breakdown, details modal & auth handlers
│   │   ├── customer.js                 # Customer dashboard logic
│   │   ├── provider.js                 # Provider dashboard logic
│   │   └── admin.js                    # Admin console logic
│   └── pages/
│       ├── customer-dashboard.html     # Customer workspace (requests, booking, reviews, account)
│       ├── provider-dashboard.html     # Provider workspace (requests, profile, services, availability)
│       └── admin.html                  # Admin control panel (verification, categories, reports, logs)
├── src/main/java/com/servicematch/backend/
│   ├── BackendApplication.java         # Spring Boot entry point
│   ├── config/                         # WebConfig (CORS & interceptor), PasswordConfig, GlobalExceptionHandler, AdminBootstrapRunner
│   ├── controller/                     # AuthController, MeController, CustomerController, CategoryController, ProviderController, RequestController, ReviewController, ReportController, AdminController, HealthController
│   ├── dto/                            # Request/response records (LoginRequest, LoginResponse, RegisterRequest, Dtos)
│   ├── model/                          # Domain records (User, Provider, Category, ServiceItem, AvailabilitySlot, ServiceRequest, Review, Report, ActivityLog)
│   ├── ranking/                        # ScoringService, SearchService, MaxHeap
│   ├── Repository/                     # JdbcTemplate repositories for PostgreSQL
│   └── security/                       # JwtUtil, AuthInterceptor, Auth helper
├── src/main/resources/
│   ├── application.properties          # Datasource, JPA & JWT configuration (with env overrides)
│   └── db/migration/                   # SQL migrations (V1 schema alignment, V2 demo data, V3 Hubballi dataset)
├── src/test/java/com/servicematch/backend/
│   ├── BackendApplicationTests.java
│   ├── DatabaseIntegrationTest.java    # End-to-end PostgreSQL integration tests
│   └── MaxHeapTest.java                # Ranking heap unit tests
└── pom.xml
```

---

## Ranking Algorithm

Verified, active providers matching the customer's mandatory filters (category, location, budget, and non-conflicting availability) are scored using:

$$S = 0.30M + 0.25R + 0.15E + 0.15L + 0.10P + 0.05A$$

- **M (30%)** — Service Relevance (keyword, category, name/business, description match)
- **R (25%)** — Customer Feedback (average review rating)
- **E (15%)** — Experience (years of experience)
- **L (15%)** — Location Suitability (city & service area match)
- **P (10%)** — Price Suitability (starting price vs. budget)
- **A (5%)** — Availability Preference (available dates and time slots)

`SearchService` extracts the top 10 providers using `MaxHeap` with deterministic provider-ID tie-breaking and returns the full score breakdown for UI transparency.

---

## Database Schema (`servicematch_db`)

PostgreSQL tables:
1. `users` — Customers, providers, and admins (`role`, `email`, `phone`, `password_hash`)
2. `provider_profiles` — Business name, experience, description, `verification_status` (`pending` / `verified` / `rejected`), `is_active`
3. `categories` — Service categories with `is_active` toggle
4. `services` — Provider-offered services linked to `categories` with INR pricing
5. `service_areas` — Cities, localities, and pincodes served by each provider
6. `availability` — Calendar dates (`YYYY-MM-DD`) and slots (`Morning`, `Afternoon`, `Evening`)
7. `service_requests` — Customer bookings (`pending`, `accepted`, `rejected`, `completed`, `cancelled`) with overlap prevention
8. `reviews` — 1–5 star ratings and comments (one per completed `service_requests` row)
9. `reports` — Customer/user reports on providers or reviews (`pending`, `dismissed`, `resolved`)
10. `admin_actions` — Persistent admin audit log

---

## Prerequisites

- **Java Development Kit (JDK) 21**
- **PostgreSQL** (database `servicematch_db` running on `localhost:5432`)
- **Node.js** (or VS Code Live Server) to serve the static frontend

---

## Setup & Running Locally

### 1. Configure Environment Variables (Optional Overrides)

Defaults are defined in `src/main/resources/application.properties` and can be overridden via environment variables:

- `SERVICEMATCH_DB_URL` (default: `jdbc:postgresql://localhost:5432/servicematch_db`)
- `SERVICEMATCH_DB_USER` (default: `postgres`)
- `SERVICEMATCH_DB_PASSWORD`
- `SERVICEMATCH_JWT_SECRET`
- `SERVICEMATCH_ADMIN_EMAIL` / `SERVICEMATCH_ADMIN_PASSWORD` (optional: bootstraps an admin user on startup if not already present)

### 2. Start the Spring Boot Backend

From `e:\Mini_Project` in PowerShell:

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
.\mvnw.cmd spring-boot:run
```

Verify the backend is running at `http://localhost:8080/api/health` (`{"status":"ok"}`).

### 3. Serve the Frontend

Open `frontend servicematch/index.html` with VS Code Live Server, or run from a second PowerShell terminal:

```powershell
npx --yes serve "e:\Mini_Project\frontend servicematch" -l 5500
```

Open `http://localhost:5500/index.html` in your browser.

### 4. Run Tests

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
.\mvnw.cmd test
```

---

## Core REST API Endpoints

- **Public:** `GET /api/health`, `GET /api/categories`, `GET /api/providers/verified`, `POST /api/providers/search`, `GET /api/providers/{id}`, `GET /api/providers/{id}/services`, `GET /api/providers/{id}/reviews`, `POST /api/login`, `POST /api/register`
- **Authenticated User:** `GET /api/me`, `PATCH /api/customers/{id}`, `POST /api/reports`
- **Customer:** `POST /api/requests`, `GET /api/customers/{id}/requests`, `PATCH /api/requests/{id}` (cancel), `POST /api/reviews`
- **Provider:** `GET /api/providers/{id}/requests`, `PATCH /api/requests/{id}` (accept/reject/complete), `PATCH /api/providers/{id}`, `PATCH /api/providers/{id}/availability`, `POST /api/providers/{id}/services`, `PATCH /api/services/{serviceId}`, `DELETE /api/services/{serviceId}`
- **Admin:** `GET /api/admin/providers`, `PATCH /api/providers/{id}`, `PATCH /api/providers/{id}/verification`, `GET /api/admin/requests`, `GET /api/admin/categories`, `POST /api/admin/categories`, `PATCH /api/admin/categories/{id}`, `PATCH /api/admin/categories/{id}/status`, `GET /api/reports`, `PATCH /api/reports/{id}`, `GET /api/admin/activity-logs`

# Architecture — Passport Automation System

## 1. Overview

The system follows a classic **3-tier architecture**, separating the user
interface, business logic, and data storage into independently
replaceable layers.

```
 ┌─────────────────────────┐
 │   Presentation tier      │   HTML / CSS / JavaScript (browser)
 │   frontend/               │   - forms, dashboards, status views
 └────────────┬─────────────┘
              │ HTTP requests / JSON (REST API)
 ┌────────────▼─────────────┐
 │   Application / Logic tier│   Node.js + Express
 │   backend/                 │   - routing, auth (JWT), validation,
 │                            │     status-transition rules
 └────────────┬─────────────┘
              │ SQL (mysql2 connection pool)
 ┌────────────▼─────────────┐
 │   Data tier                │   MySQL
 │   database/schema.sql      │   - applicants, admins, applications,
 │                            │     appointments, police_verifications,
 │                            │     passports
 └───────────────────────────┘
```

Each tier only talks to the tier directly below it: the frontend never
queries the database directly, and the backend never renders HTML — it
only returns JSON. This keeps the tiers loosely coupled, so the frontend
could be swapped for a mobile app, or MySQL swapped for another RDBMS,
without changing the other layers.

## 2. Presentation tier

Plain HTML/CSS/JS (no framework), chosen for simplicity and to keep the
project dependency-free on the client side.

| Page | Purpose |
|---|---|
| `index.html` | Landing page |
| `register.html` / `login.html` | Applicant sign-up and login |
| `admin-login.html` | Officer login |
| `dashboard.html` / `apply.html` | Applicant: view / submit applications |
| `admin-dashboard.html` | Officer: manage all applications |

`js/api.js` centralizes all calls to the backend (attaches the JWT,
parses JSON, throws on error) so every page reuses the same request logic.

## 3. Application / logic tier

Node.js + Express, organized by the standard **MVC-ish** pattern:

- **routes/** — map URLs to controller functions and attach middleware
- **controllers/** — business logic (validation, status transitions)
- **middleware/auth.js** — verifies the JWT and checks the caller's role
  (`applicant` vs `admin`) before a controller runs
- **config/db.js** — a single MySQL connection pool shared by all queries

### Key REST endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Applicant sign-up |
| POST | `/api/auth/login` | Public | Applicant login |
| POST | `/api/auth/admin/login` | Public | Officer login |
| POST | `/api/applications` | Applicant | Submit a new application |
| GET | `/api/applications/mine` | Applicant | View own applications |
| GET | `/api/applications` | Admin | View / filter all applications |
| PATCH | `/api/applications/:id/status` | Admin | Update application status |
| POST | `/api/appointments` | Admin | Schedule a verification appointment |
| POST | `/api/admin/verify` | Admin | Record police verification result |
| POST | `/api/admin/issue` | Admin | Issue the passport |
| GET | `/api/admin/dashboard` | Admin | Summary counts for the dashboard |

Authentication uses **JWT bearer tokens**: on login the server signs a
token containing `{ id, role, email }`; the frontend stores it in
`localStorage` and sends it as `Authorization: Bearer <token>` on every
subsequent request. `verifyToken` middleware checks the signature and
expiry; `requireApplicant` / `requireAdmin` enforce role-based access.

## 4. Data tier

MySQL schema with 6 tables (see `database/schema.sql` for full DDL):

- `applicants` — citizen accounts
- `admins` — officer accounts, with a `role` column for future
  differentiation (officer / police_verifier / super_admin)
- `applications` — one row per passport application, with a `status`
  enum that drives the whole workflow
- `appointments` — document-verification appointment slots
- `police_verifications` — verification history, linked to the officer
  who recorded it
- `passports` — issued passport records (number, issue/expiry dates)

Foreign keys enforce referential integrity (e.g. an application cannot
exist without a valid applicant; deleting an applicant cascades to their
applications).

## 5. Application status workflow

```
Submitted → Under Review → Appointment Scheduled
   → Police Verification Pending → Police Verification Cleared
   → Approved → Passport Issued
```
(`Rejected` can occur at the review or verification stage.)

This state machine is enforced in the application tier: `applicationController`
validates status values, and issuing a passport in `adminController` is
only allowed once an application is `Approved` or `Police Verification Cleared`.

## 6. Security notes

- Passwords are hashed with **bcrypt** before storage — plaintext
  passwords are never persisted.
- All admin-only and applicant-only routes are protected by middleware,
  not just hidden in the UI.
- `.env` (not committed) holds the database credentials and JWT secret;
  `.env.example` documents the required variables.

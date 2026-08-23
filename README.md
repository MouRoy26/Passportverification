# Passport Automation System

A 3-tier web application that automates the passport application lifecycle:
registration, application submission, appointment scheduling, police
verification, and passport issuance.

Software Engineering course project.

## 3-tier architecture

| Tier | Technology | Responsibility |
|---|---|---|
| Presentation | HTML, CSS, vanilla JavaScript (`frontend/`) | Forms, dashboards, status tracking UI |
| Application / Logic | Node.js + Express (`backend/`) | REST API, authentication, business rules |
| Data | MySQL (`database/schema.sql`) | Persistent storage |

See `ARCHITECTURE.md` for the full design write-up (ER diagram description,
API endpoint list, and request flow).

## Features

**Applicant**
- Register and log in
- Submit a Fresh / Reissue / Tatkal passport application
- Track application status, appointment, and (once issued) passport number

**Officer / Admin**
- Dashboard with application counts
- View and filter all applications by status
- Schedule document-verification appointments
- Record police verification results
- Issue the passport (auto-generates passport number, issue/expiry dates)

## Project structure

```
passport-automation-system/
├── backend/                 Application tier (Node.js + Express)
│   ├── config/db.js         MySQL connection pool
│   ├── controllers/         Business logic
│   ├── middleware/auth.js   JWT auth + role guards
│   ├── routes/              Express routers
│   ├── utils/seedAdmin.js   Creates the default admin login
│   ├── server.js            App entry point
│   └── .env.example
├── frontend/                 Presentation tier (static HTML/CSS/JS)
│   ├── css/style.css
│   ├── js/                  api.js, auth.js, dashboard.js, apply.js, admin.js
│   └── *.html                index, register, login, admin-login,
│                               dashboard, apply, admin-dashboard
├── database/schema.sql       Data tier: table definitions
└── README.md
```

## Setup

### 1. Database
```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env      # then edit .env with your MySQL credentials and a JWT secret
npm run seed:admin        # creates admin@passport.gov / Admin@123
npm start                 # or: npm run dev (auto-restart)
```
The server starts on `http://localhost:5000` and also serves the frontend
directly, so you can open `http://localhost:5000` in a browser and use the
whole app without a separate frontend server.

### 3. Frontend (alternative)
The frontend is plain static files, so you can also open
`frontend/index.html` directly, or serve it with any static file server —
just make sure `API_BASE` in `frontend/js/api.js` points at your backend
if you host them separately.

## Default logins
- Admin: `admin@passport.gov` / `Admin@123` (created by `npm run seed:admin`)
- Applicant: register your own via the "Apply now" button

## Tech stack
Node.js, Express, MySQL (mysql2), JWT (jsonwebtoken), bcryptjs, HTML5, CSS3, vanilla JavaScript.

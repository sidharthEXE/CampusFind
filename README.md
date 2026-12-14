# CampusFind – Campus Lost and Found Management System

A full-stack web application built for **Brainware University** to help students and staff report lost belongings, post found items, search across verified campus locations, and complete administrator-verified ownership claims and handovers.

---

## Academic Project Information

- **Project Name:** CampusFind – Campus Lost and Found Management System
- **Project Type:** Diploma Final Year Project
- **Degree:** Diploma in Computer Science and Engineering
- **Department:** Department of Computer Science and Engineering
- **University:** Brainware University

---

## Project Objectives

- Centralize lost and found reporting across **34 Brainware University campus locations**.
- Replace informal notice boards and scattered chat groups with a searchable, categorized portal.
- Protect user privacy by keeping personal contact details and ownership verification proofs confidential.
- Enforce a two-step administrative recovery workflow: **Claim Approval (`claimed`) → Physical Handover Verification (`returned`)**.

---

## Key Features

### Student Features
- Registration and login restricted to official `@brainwareuniversity.ac.in` email addresses (with lowercase normalization and `bcrypt` password hashing).
- Report **Lost** or **Found** items with 34 grouped campus locations, optional location details, category selection (18 categories), and image upload with preview (JPG/JPEG/PNG/WEBP, max 5 MB).
- Browse and filter open listings by keyword, Lost/Found type, category, campus location, and date.
- Submit confidential ownership claims on open found items (with database-level duplicate pending claim prevention).
- Student dashboard to manage personal listings, edit profile, and track claim statuses (`Pending`, `Approved`, `Rejected`).

### Administrator Features
- Dedicated Admin Portal (`/admin` and `/admin/login`) protected by JWT and role-based access control.
- Platform overview metrics (total users, lost items, found items, claims, pending claims, returned items).
- Manage Users, Manage Lost Items, and Manage Found Items with thumbnails, category/location/status filters, status updates, and deletion.
- Review ownership claims with remarks, approve/reject decisions, and verify physical handover to mark items as `Returned`.

---

## Technologies Used

- **Frontend:** React 18, Vite 5, React Router DOM 6, Axios, Lucide React, CSS3
- **Backend:** Node.js, Express.js 4, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `multer`, `cors`, `dotenv`
- **Database:** MySQL 8 (`mysql2/promise`)

---

## Screenshots

| Home / Browse Search | Report Found Item |
|---|---|
| ![Browse Items](working_screens/06_item_list_search.png) | ![Report Found Item](working_screens/05_report_found_item.png) |

| Student Dashboard | Admin Claim Review |
|---|---|
| ![Student Dashboard](working_screens/03_user_dashboard.png) | ![Admin Claim Review](working_screens/10_claim_review.png) |

More screenshots are available in [`working_screens/`](working_screens/).

---

## Project Folder Structure

```text
CampusFind/
├── backend/
│   ├── config/          # MySQL connection pool (db.js)
│   ├── controllers/     # Auth, Category, Item, Claim, Admin controllers
│   ├── middleware/      # JWT auth, admin guard, Multer upload, error handler
│   ├── models/          # Parameterized MySQL queries
│   ├── routes/          # Express REST API routes
│   ├── tests/           # Node test runner unit & API integration tests
│   ├── uploads/         # Uploaded item images & seeded real photos
│   ├── utils/           # AppError & input validators
│   ├── .env.example     # Sanitized environment template
│   └── server.js        # Express application entry point
├── database/
│   ├── schema.sql       # MySQL schema & 18 categories
│   ├── seed.sql         # Sample accounts, items, and claims
│   └── README.md        # Database documentation
├── docs/
│   ├── api-documentation.md
│   ├── architecture.md
│   └── diagrams.md      # 9 Mermaid diagrams (DFD, ER, Use Case, Workflows)
├── frontend/
│   ├── public/          # Static assets
│   └── src/
│       ├── components/  # Navbar, Footer, ItemCard, ProtectedRoute, etc.
│       ├── constants/   # 34 Brainware University campus locations
│       ├── context/     # AuthContext & ToastContext
│       ├── hooks/       # useDebounce
│       ├── layouts/     # MainLayout
│       ├── pages/       # Home, Browse, Report, Details, Claim, Dashboards, Auth
│       ├── services/    # Axios API client
│       └── utils/       # Frontend email/form validators
├── working_screens/     # Application screenshots
├── .gitignore
├── IMAGE_CREDITS.md     # Wikimedia Commons image attributions
├── package.json         # Root scripts (dev, build, test)
└── README.md
```

---

## Installation & Local Setup

### Prerequisites
- Node.js (v18 or higher)
- MySQL Server 8.0+

### 1. Clone & Install Dependencies
```powershell
git clone https://github.com/sidharthEXE/CampusFind.git
cd CampusFind
npm --prefix backend install
npm --prefix frontend install
```

### 2. Environment Configuration
Copy `backend/.env.example` to `backend/.env` and fill in your local MySQL credentials and a strong random `JWT_SECRET`:
```powershell
Copy-Item backend\.env.example backend\.env
```

### 3. Database Setup
Run [`database/schema.sql`](database/schema.sql) followed by [`database/seed.sql`](database/seed.sql) in MySQL Workbench or MySQL CLI. See [`database/README.md`](database/README.md) for table details.

Demo accounts created by `seed.sql` (for local testing only):
- **Student:** `aarav.sharma@brainwareuniversity.ac.in` / `Student@123`
- **Admin:** `admin@brainwareuniversity.ac.in` / `admin`

### 4. Run the Application
Start both backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) from the project root:
```powershell
npm run dev
```
Or run them separately:
```powershell
npm run dev:backend
npm run dev:frontend
```

### 5. Run Backend Tests
```powershell
npm test
```

---

## API Overview

Full endpoint documentation is in [`docs/api-documentation.md`](docs/api-documentation.md):
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`
- **Items:** `GET /api/items`, `GET /api/items/:id`, `POST /api/items`, `PUT /api/items/:id`, `DELETE /api/items/:id`, `GET /api/items/my-listings`
- **Categories:** `GET /api/categories`
- **Claims:** `POST /api/claims`, `GET /api/claims/my`, `GET /api/claims/:id`
- **Admin:** `GET /api/admin/dashboard`, `GET /api/admin/users`, `GET /api/admin/items`, `PUT /api/admin/items/:id/status`, `GET /api/admin/claims`, `PUT /api/admin/claims/:id/review`, `PUT /api/admin/claims/:id/handover`

---

## Future Enhancements

- Automated email/SMS notifications on claim approval and item matches.
- QR-code pickup receipts for Student Affairs Desk handover verification.
- Image similarity suggestions between newly reported lost and found items.

---

## Image Attribution

All real item photographs in `backend/uploads/` are sourced from Wikimedia Commons under open licences. See [`IMAGE_CREDITS.md`](IMAGE_CREDITS.md) for full source URLs, authors, and licences.

# System Architecture – Campus Lost-and-Found Portal

## 1. Overview

The **Campus Lost-and-Found Portal** follows a three-tier client–server architecture separating presentation, business logic, and relational data persistence:

1. **Presentation Layer (Frontend):** React.js 18 Single Page Application (SPA) bundled with Vite, communicating over REST/JSON via Axios with JWT bearer authentication.
2. **Application Layer (Backend):** Node.js + Express.js REST API structured using the **Model–View–Controller (MVC)** pattern (with JSON responses serving as the View/API contract), protected by JWT authentication, role-based authorization, input validation, and Multer file upload middleware.
3. **Data Layer (Database & Media Storage):** MySQL 8 (`campus_lost_found` database) accessed through `mysql2/promise` connection pooling with parameterized queries and ACID transactions for claim review and handover verification. Item photographs are stored on disk in `backend/uploads/` and served statically under `/uploads`.

## 2. Backend MVC Structure

- `config/db.js`: Configures the `mysql2/promise` connection pool and exposes `testConnection()`.
- `models/`: Encapsulates all SQL queries (`userModel.js`, `categoryModel.js`, `itemModel.js`, `claimModel.js`).
- `controllers/`: Implements request validation, authorization checks, and business rules (`authController.js`, `categoryController.js`, `itemController.js`, `claimController.js`, `adminController.js`).
- `routes/`: Maps REST endpoints to controllers and attaches middleware (`authRoutes.js`, `categoryRoutes.js`, `itemRoutes.js`, `claimRoutes.js`, `adminRoutes.js`).
- `middleware/`:
  - `authMiddleware.js`: `authenticate` verifies JWTs and loads the active user; `authorizeAdmin` enforces `role === 'admin'`.
  - `uploadMiddleware.js`: Configures Multer disk storage, MIME/extension filtering (`jpg`, `jpeg`, `png`, `webp`), and 5MB file size limit.
  - `errorMiddleware.js`: Centralized 404 and error formatting without leaking stack traces in production.

## 3. Key Security & Integrity Controls

- **Password Hashing:** `bcrypt` with 10 salt rounds.
- **Role Enforcement:** Public registration always assigns `role = 'student'`. Admin endpoints require both valid JWT and `role === 'admin'`.
- **Duplicate Pending Claim Prevention:** Enforced at both the controller (`ClaimModel.findPendingByItemAndClaimant`) and database (`pending_unique_key` generated column + unique index `uq_claims_pending_user_item`) levels.
- **Two-Stage Claim Recovery:** Approving a claim marks the item `claimed` (awaiting physical pickup). Only `PUT /api/admin/claims/:id/handover` records `handover_at` and transitions the item to `returned` inside a MySQL transaction.
- **Privacy:** Public item endpoints never expose user emails or claim `proof_description` fields.

# API Documentation – Campus Lost-and-Found Portal

Base URL: `http://localhost:5000/api`

All protected endpoints require the HTTP header:
```http
Authorization: Bearer <jwt_token>
```

---

## 1. Authentication APIs

### `POST /api/auth/register`
Register a new student account (`role` is always assigned as `student`).
- **Body:** `{ "name": "Aarav Sharma", "email": "aarav@campus.edu", "password": "Password123", "confirmPassword": "Password123" }`
- **Response (`201`):** `{ "success": true, "message": "Registration successful.", "data": { "token": "...", "user": { ... } } }`
- **Errors:** `400` validation error, `409` duplicate email.

### `POST /api/auth/login`
Authenticate a student or administrator.
- **Body:** `{ "email": "aarav@campus.edu", "password": "Password123" }`
- **Response (`200`):** `{ "success": true, "message": "Login successful.", "data": { "token": "...", "user": { ... } } }`
- **Errors:** `400` missing fields, `401` invalid credentials.

### `GET /api/auth/me` *(Protected)*
Return the currently authenticated user profile.

### `PUT /api/auth/profile` *(Protected)*
Update the logged-in user's name, email, and optionally password (`currentPassword`, `newPassword`).

---

## 2. Category APIs

### `GET /api/categories`
List all item categories along with open item counts.

---

## 3. Item APIs

### `GET /api/items/stats`
Public summary counts (`total_items`, `total_lost`, `total_found`, `total_returned`, `total_open`, `total_users`).

### `GET /api/items` and `GET /api/items/search`
Browse open items sorted newest first with pagination.
- **Query Params:** `search`, `type` (`lost` | `found`), `category` (category_id), `location`, `date` (`YYYY-MM-DD`), `page` (default `1`), `limit` (default `12`, max `50`).

### `GET /api/items/my-listings` *(Protected)*
List all items posted by the authenticated user.

### `GET /api/items/:id`
Get full public details for an item. Private poster email and claim proofs are never exposed.

### `POST /api/items` *(Protected, `multipart/form-data`)*
Create a new lost or found item listing.
- **Fields:** `item_name`, `category_id`, `item_type` (`lost` | `found`), `description`, `location`, `item_date` (`YYYY-MM-DD`), `image` (optional JPG/PNG/WEBP up to 5MB).

### `PUT /api/items/:id` *(Protected – Owner or Admin, `multipart/form-data`)*
Update an eligible item listing.

### `DELETE /api/items/:id` *(Protected – Owner or Admin)*
Delete an item listing and its uploaded image.

---

## 4. Claim APIs

### `POST /api/claims` *(Protected)*
Submit an ownership claim for an `open` `found` item not posted by the claimant. Prevents duplicate pending claims for the same item by the same user (`409`).
- **Body:** `{ "item_id": 3, "proof_description": "..." }`

### `GET /api/claims/my` *(Protected)*
List all claims submitted by the authenticated student.

### `GET /api/claims/:id` *(Protected – Claimant or Admin)*
View a specific claim's details and ownership proof.

---

## 5. Admin APIs *(Protected – `role === 'admin'`)*

### `GET /api/admin/dashboard`
Returns platform statistics (`total_users`, `total_lost_items`, `total_found_items`, `total_claims`, `pending_claims`, `approved_claims`, `rejected_claims`, `returned_items`) and `category_breakdown`.

### `GET /api/admin/users`
List registered users with search, role filter, and pagination.

### `DELETE /api/admin/users/:id`
Delete a user account (cannot delete self).

### `GET /api/admin/items`
List all items across all statuses with search, type, status, and category filters.

### `PUT /api/admin/items/:id/status`
Update an item's status (`open`, `claimed`, `returned`, `closed`).

### `DELETE /api/admin/items/:id`
Delete any item listing.

### `GET /api/admin/claims`
List all claims with status (`pending`, `approved`, `rejected`) and search filters.

### `PUT /api/admin/claims/:id/review`
Approve or reject a pending claim. Approving transitions the item to `claimed` (awaiting handover).
- **Body:** `{ "status": "approved" | "rejected", "admin_remarks": "..." }`

### `PUT /api/admin/claims/:id/handover`
Verify physical handover for an `approved` claim. Sets `handover_at = NOW()` and updates the item status to `returned`.
- **Body:** `{ "admin_remarks": "Optional handover note" }`

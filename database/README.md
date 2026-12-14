# Database Documentation — `campus_lost_found`

This directory contains the MySQL 8 schema and demonstration seed data for **CampusFind – Campus Lost and Found Management System**.

## Files

- [`schema.sql`](schema.sql) — Creates the `campus_lost_found` database, all 4 tables, foreign keys, indexes, and the 18 default categories.
- [`seed.sql`](seed.sql) — Populates sample `@brainwareuniversity.ac.in` student accounts, an administrator account, sample items mapped to local images, and sample claims. Uses `INSERT IGNORE` so it can be run safely without duplicating records.

## Tables & Relationships

| Table | Primary Key | Foreign Keys | Purpose |
|---|---|---|---|
| `users` | `user_id` | — | Stores students and administrators (`role`: `student` \| `admin`). |
| `categories` | `category_id` | — | Stores item categories (18 default categories). |
| `items` | `item_id` | `user_id` → `users`, `category_id` → `categories` | Stores lost/found reports, Brainware University location, `location_details`, `contact_info`, `image_url`, and `status` (`open`, `claimed`, `returned`, `closed`). |
| `claims` | `claim_id` | `item_id` → `items`, `claimant_id` → `users`, `reviewed_by` → `users` | Stores ownership claims, confidential `proof_description`, admin review remarks, `reviewed_at`, and `handover_at`. |

### Key Constraints
- **1-to-Many:** One user can post multiple items and submit multiple claims; one category can have multiple items; one item can receive multiple claims.
- **Duplicate Pending Claim Prevention:** A virtual generated column `pending_unique_key` with `UNIQUE KEY uq_claims_pending_user_item` prevents the same student from submitting multiple `pending` claims on the same item.

## Setup Instructions

1. Ensure MySQL Server 8.0+ is running.
2. Execute `schema.sql` first, then `seed.sql` in MySQL Workbench or MySQL CLI:
   ```sql
   SOURCE database/schema.sql;
   SOURCE database/seed.sql;
   ```
3. Configure your local credentials in `backend/.env` (copied from `backend/.env.example`).

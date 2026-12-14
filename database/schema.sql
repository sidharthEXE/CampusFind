-- ============================================================
-- Campus Lost-and-Found Portal - MySQL Database Schema
-- Database: campus_lost_found
-- ============================================================

CREATE DATABASE IF NOT EXISTS campus_lost_found
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campus_lost_found;

-- ------------------------------------------------------------
-- Table 1: users
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table 2: categories
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  category_id INT AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- Insert default categories
INSERT IGNORE INTO categories (category_name) VALUES
  ('Electronics'),
  ('Mobile Phones'),
  ('Laptops & Computers'),
  ('Accessories'),
  ('Bags & Backpacks'),
  ('Books & Notebooks'),
  ('Identity Cards'),
  ('Wallets & Money'),
  ('Keys'),
  ('Watches'),
  ('Clothing'),
  ('Water Bottles'),
  ('Stationery'),
  ('Earphones & Headphones'),
  ('Chargers & Cables'),
  ('Sports Equipment'),
  ('Documents'),
  ('Other');

-- ------------------------------------------------------------
-- Table 3: items
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS items (
  item_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category_id INT NOT NULL,
  item_name VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  item_type ENUM('lost', 'found') NOT NULL,
  location VARCHAR(150) NOT NULL,
  location_details VARCHAR(255) NULL,
  contact_info VARCHAR(150) NULL,
  item_date DATE NOT NULL,
  image_url VARCHAR(255) NULL,
  status ENUM('open', 'claimed', 'returned', 'closed') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_items_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_items_category
    FOREIGN KEY (category_id) REFERENCES categories(category_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  INDEX idx_items_type (item_type),
  INDEX idx_items_status (status),
  INDEX idx_items_category (category_id),
  INDEX idx_items_location (location),
  INDEX idx_items_date (item_date),
  INDEX idx_items_created_at (created_at)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table 4: claims
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS claims (
  claim_id INT AUTO_INCREMENT PRIMARY KEY,
  item_id INT NOT NULL,
  claimant_id INT NOT NULL,
  proof_description TEXT NOT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  reviewed_by INT NULL,
  admin_remarks TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME NULL,
  handover_at DATETIME NULL,
  -- Generated column to prevent duplicate pending claims by the same user for the same item
  pending_unique_key VARCHAR(64) GENERATED ALWAYS AS (
    CASE WHEN status = 'pending' THEN CONCAT(item_id, ':', claimant_id) ELSE NULL END
  ) VIRTUAL,
  CONSTRAINT fk_claims_item
    FOREIGN KEY (item_id) REFERENCES items(item_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_claims_claimant
    FOREIGN KEY (claimant_id) REFERENCES users(user_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_claims_reviewer
    FOREIGN KEY (reviewed_by) REFERENCES users(user_id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  UNIQUE KEY uq_claims_pending_user_item (pending_unique_key),
  INDEX idx_claims_item (item_id),
  INDEX idx_claims_claimant (claimant_id),
  INDEX idx_claims_status (status),
  INDEX idx_claims_created_at (created_at)
) ENGINE=InnoDB;

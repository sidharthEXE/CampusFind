-- ============================================================
-- Campus Lost-and-Found Portal - Sample Seed Data
-- ============================================================
-- Note: Sample passwords for all seeded accounts:
--   Admin:   admin
--   Student: Student@123
-- Hashes generated with bcrypt (10 rounds).
-- ============================================================

USE campus_lost_found;

-- Seed Users
INSERT IGNORE INTO users (user_id, name, email, password_hash, role) VALUES
  (1, 'Campus Administrator', 'admin@brainwareuniversity.ac.in', '$2b$10$Jq6IR1fmxUdsn21tbTtjhePqzAQH7fSeT.wQvpoIR5/zW1XX.wBrC', 'admin'),
  (2, 'Aarav Sharma', 'aarav.sharma@brainwareuniversity.ac.in', '$2b$10$DudWq8Snzjoc9MbKuHpMuecutPVA1Z3iFnluuwNx49ye1/2Ko2VVy', 'student'),
  (3, 'Priya Nair', 'priya.nair@brainwareuniversity.ac.in', '$2b$10$DudWq8Snzjoc9MbKuHpMuecutPVA1Z3iFnluuwNx49ye1/2Ko2VVy', 'student'),
  (4, 'Rohan Verma', 'rohan.verma@brainwareuniversity.ac.in', '$2b$10$DudWq8Snzjoc9MbKuHpMuecutPVA1Z3iFnluuwNx49ye1/2Ko2VVy', 'student'),
  (5, 'Ananya Sen', 'ananya.sen@brainwareuniversity.ac.in', '$2b$10$DudWq8Snzjoc9MbKuHpMuecutPVA1Z3iFnluuwNx49ye1/2Ko2VVy', 'student'),
  (6, 'Sourav Das', 'sourav.das@brainwareuniversity.ac.in', '$2b$10$DudWq8Snzjoc9MbKuHpMuecutPVA1Z3iFnluuwNx49ye1/2Ko2VVy', 'student'),
  (7, 'Megha Roy', 'megha.roy@brainwareuniversity.ac.in', '$2b$10$DudWq8Snzjoc9MbKuHpMuecutPVA1Z3iFnluuwNx49ye1/2Ko2VVy', 'student'),
  (8, 'Arnab Ghosh', 'arnab.ghosh@brainwareuniversity.ac.in', '$2b$10$DudWq8Snzjoc9MbKuHpMuecutPVA1Z3iFnluuwNx49ye1/2Ko2VVy', 'student');

-- Ensure all 18 categories exist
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

-- Seed Sample Items with Brainware University locations and real licensed photos in backend/uploads/
INSERT IGNORE INTO items (item_id, user_id, category_id, item_name, description, item_type, location, location_details, item_date, image_url, status) VALUES
  (1, 2, 1, 'Silver MacBook Air Charger (67W)', 'Found a white/silver USB-C Apple MacBook charger near the 2nd floor study tables.', 'found', 'Central Library – Second Floor', 'Quiet reading zone, table 4', DATE_SUB(CURDATE(), INTERVAL 2 DAY), '/uploads/real-macbook-charger.jpg', 'open'),
  (2, 3, 7, 'University Student ID Card', 'Lost my laminated university ID card with blue lanyard near the courtyard.', 'lost', 'University Courtyard', 'Near the main walkway', DATE_SUB(CURDATE(), INTERVAL 3 DAY), '/assets/items/student-id-card.png', 'open'),
  (3, 4, 14, 'Sony WH-1000XM4 Headphones', 'Black wireless over-ear headphones in a grey hard-shell case.', 'found', 'Main Auditorium', 'Bench near auditorium entrance', DATE_SUB(CURDATE(), INTERVAL 1 DAY), '/uploads/real-bluetooth-headphones.jpg', 'open'),
  (4, 2, 6, 'Introduction to Algorithms (CLRS 4th Ed)', 'Hardcover textbook with sticky notes inside the first three chapters.', 'lost', 'University Building 3', 'Room 304, second row', DATE_SUB(CURDATE(), INTERVAL 5 DAY), '/uploads/real-math-textbook.jpg', 'open'),
  (5, 3, 9, 'Hostel Room & Bike Keychain', 'Set of 3 silver keys on a red leather university keychain.', 'found', 'Main Parking Area', 'Near two-wheeler parking lane', DATE_SUB(CURDATE(), INTERVAL 4 DAY), '/uploads/real-keychain.jpg', 'claimed'),
  (6, 4, 5, 'Navy Blue Wildcraft Backpack', 'Medium navy backpack containing a water bottle and spiral notebook.', 'found', 'Sports Complex', 'Bleachers near indoor court', DATE_SUB(CURDATE(), INTERVAL 7 DAY), '/uploads/real-backpack.jpg', 'returned'),
  (7, 5, 12, 'Matte Black Insulated Bottle', 'Matte black insulated steel water bottle left near the juice counter.', 'found', 'Food Court', 'Corner table near juice counter', DATE_SUB(CURDATE(), INTERVAL 1 DAY), '/uploads/real-black-water-bottle.jpg', 'open'),
  (8, 6, 15, 'HP 65W Laptop Charger', 'Black HP barrel-pin laptop power adapter.', 'found', 'University Building 3', 'Third-floor computer laboratory, desk row B', DATE_SUB(CURDATE(), INTERVAL 2 DAY), '/uploads/real-laptop-charger.jpg', 'open'),
  (9, 7, 5, 'Blue Student Backpack', 'Navy blue backpack with a small keychain clipped to the front zip.', 'lost', 'Canteen 1', 'Seating area near counter 2', DATE_SUB(CURDATE(), INTERVAL 2 DAY), '/uploads/real-backpack.jpg', 'open'),
  (10, 8, 1, 'Casio fx-991EX Calculator', 'Scientific calculator left on the lab desk after afternoon session.', 'lost', 'University Building 2', 'Room 204', DATE_SUB(CURDATE(), INTERVAL 3 DAY), '/uploads/real-casio-fx991ex.jpg', 'open'),
  (11, 2, 7, 'Brainware Student ID Card', 'Student ID card found near the ground floor issue counter.', 'found', 'Main Library', 'Ground floor issue desk', DATE_SUB(CURDATE(), INTERVAL 1 DAY), '/assets/items/student-id-card.png', 'open'),
  (12, 3, 14, 'White Wireless Earbuds', 'Wireless earbuds charging case found near the indoor badminton court.', 'found', 'Sports Complex', 'Indoor badminton court bench', DATE_SUB(CURDATE(), INTERVAL 4 DAY), '/uploads/real-wireless-earbuds.jpg', 'open'),
  (13, 4, 11, 'Grey Pullover Hoodie', 'Size L grey cotton hoodie left in the common TV room.', 'lost', 'Boys'' Hostel', 'Ground floor common room', DATE_SUB(CURDATE(), INTERVAL 5 DAY), '/assets/items/grey-hoodie.png', 'open'),
  (14, 5, 6, 'Notebook – Data Structures', 'Green spiral-bound notebook left in Room 408.', 'found', 'University Building 4', 'Room 408', DATE_SUB(CURDATE(), INTERVAL 3 DAY), '/uploads/real-spiral-notebook.jpg', 'open'),
  (15, 6, 8, 'Black Leather Wallet', 'Bifold black leather wallet dropped near the billing counter.', 'lost', 'Food Court', 'Near main billing counter', DATE_SUB(CURDATE(), INTERVAL 6 DAY), '/uploads/real-black-leather-wallet.jpg', 'claimed'),
  (16, 7, 1, 'SanDisk 64GB USB Flash Drive', 'Black & silver USB drive plugged into workstation PC-14.', 'found', 'Computer Laboratory', 'Lab 2, workstation PC-14', DATE_SUB(CURDATE(), INTERVAL 2 DAY), '/uploads/real-sandisk-usb-drive.jpg', 'open'),
  (17, 8, 10, 'Casio Analog Wrist Watch', 'Black leather strap analog watch lost near the seminar room.', 'lost', 'University Building 5', 'Outside seminar room', DATE_SUB(CURDATE(), INTERVAL 4 DAY), '/assets/items/casio-wrist-watch.png', 'open'),
  (18, 2, 13, 'Blue Geometry Box', 'Geometry set left on the second-floor corridor bench.', 'found', 'University Building 1', 'Second-floor corridor bench', DATE_SUB(CURDATE(), INTERVAL 5 DAY), '/assets/items/blue-geometry-box.png', 'open'),
  (19, 3, 11, 'White Running Sports Shoes', 'Size 9 white sneakers in a drawstring bag near the track.', 'lost', 'Sports Ground', 'Running track side bench', DATE_SUB(CURDATE(), INTERVAL 7 DAY), '/uploads/real-white-sneakers.jpg', 'open'),
  (20, 4, 3, 'Silver Dell Inspiron Laptop', 'Found in a grey sleeve at study carrel #12; handed to library desk.', 'found', 'Central Library – First Floor', 'Study carrel #12', DATE_SUB(CURDATE(), INTERVAL 1 DAY), '/uploads/real-dell-inspiron-laptop.jpg', 'claimed'),
  (21, 5, 12, 'Red Steel Water Bottle', '750ml red insulated bottle left on the outdoor table.', 'lost', 'Veg Canteen', 'Outdoor seating table', DATE_SUB(CURDATE(), INTERVAL 3 DAY), '/assets/items/red-water-bottle.png', 'open'),
  (22, 6, 9, 'Honda Motorcycle Keychain', 'Single bike key with a maroon leather fob near row C.', 'found', 'Main Parking Area', 'Row C parking slot', DATE_SUB(CURDATE(), INTERVAL 2 DAY), '/uploads/real-keychain.jpg', 'open'),
  (23, 7, 14, 'Black Bluetooth Headphones', 'Over-ear wireless headphones left under seat G-14.', 'lost', 'Main Auditorium', 'Row G, seat 14', DATE_SUB(CURDATE(), INTERVAL 6 DAY), '/uploads/real-sony-headphones.jpg', 'open'),
  (24, 8, 6, 'Engineering Mathematics Textbook', 'B.S. Grewal hardcover found outside Room 602.', 'found', 'University Building 6', 'Outside Room 602', DATE_SUB(CURDATE(), INTERVAL 8 DAY), '/uploads/real-math-textbook.jpg', 'returned'),
  (25, 2, 15, '20000mAh Power Bank', 'Matte black power bank left on the charging station bench.', 'found', 'University Building 7', 'Ground floor charging bench', DATE_SUB(CURDATE(), INTERVAL 2 DAY), '/uploads/real-power-bank.jpg', 'open'),
  (26, 3, 4, 'Black Folding Umbrella', 'Compact black umbrella found near the security booth.', 'found', 'Main Gate (Gate 1)', 'Security check booth', DATE_SUB(CURDATE(), INTERVAL 1 DAY), '/assets/items/black-umbrella.png', 'open');

-- Seed Sample Claims
INSERT IGNORE INTO claims (claim_id, item_id, claimant_id, proof_description, status, reviewed_by, admin_remarks, reviewed_at, handover_at) VALUES
  (1, 3, 2, 'The case has a small scratch on the zipper and a sticker of a mountain inside the mesh pocket.', 'pending', NULL, NULL, NULL, NULL),
  (2, 5, 4, 'The keychain has my room number tag B-312 scratched on the back of the red leather fob and a Hero cycle key.', 'approved', 1, 'Details match the physical item held at Student Affairs Desk. Ready for handover.', NOW(), NULL),
  (3, 6, 3, 'The spiral notebook inside has my name Priya Nair written on the first page and a teal Contigo bottle.', 'approved', 1, 'Verified ID card and notebook signature at pickup.', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY));

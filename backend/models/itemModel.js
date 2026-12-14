const { pool } = require('../config/db');

const ItemModel = {
  async findPublic({
    search = '',
    itemType = '',
    categoryId = '',
    location = '',
    date = '',
    limit = 12,
    offset = 0,
  }) {
    const conditions = ["i.status = 'open'"];
    const params = [];

    if (search) {
      conditions.push('(i.item_name LIKE ? OR i.description LIKE ? OR i.location LIKE ?)');
      const pattern = `%${search}%`;
      params.push(pattern, pattern, pattern);
    }

    if (itemType && ['lost', 'found'].includes(itemType)) {
      conditions.push('i.item_type = ?');
      params.push(itemType);
    }

    if (categoryId) {
      conditions.push('i.category_id = ?');
      params.push(Number(categoryId));
    }

    if (location) {
      conditions.push('i.location LIKE ?');
      params.push(`%${location}%`);
    }

    if (date) {
      conditions.push('i.item_date = ?');
      params.push(date);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const [rows] = await pool.query(
      `SELECT
         i.item_id,
         i.user_id,
         i.category_id,
         c.category_name,
         i.item_name,
         i.description,
         i.item_type,
         i.location,
         i.location_details,
         i.item_date,
         i.image_url,
         i.status,
         i.created_at,
         u.name AS posted_by_name
       FROM items i
       INNER JOIN categories c ON i.category_id = c.category_id
       INNER JOIN users u ON i.user_id = u.user_id
       ${whereClause}
       ORDER BY i.created_at DESC, i.item_id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM items i ${whereClause}`,
      params
    );

    return {
      items: rows,
      total: countRows[0].total,
    };
  },

  async findAllAdmin({
    search = '',
    itemType = '',
    status = '',
    categoryId = '',
    location = '',
    limit = 20,
    offset = 0,
  }) {
    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(i.item_name LIKE ? OR i.location LIKE ? OR u.name LIKE ?)');
      const pattern = `%${search}%`;
      params.push(pattern, pattern, pattern);
    }

    if (itemType && ['lost', 'found'].includes(itemType)) {
      conditions.push('i.item_type = ?');
      params.push(itemType);
    }

    if (status && ['open', 'claimed', 'returned', 'closed'].includes(status)) {
      conditions.push('i.status = ?');
      params.push(status);
    }

    if (categoryId) {
      conditions.push('i.category_id = ?');
      params.push(Number(categoryId));
    }

    if (location) {
      conditions.push('i.location LIKE ?');
      params.push(`%${location}%`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT
         i.item_id,
         i.user_id,
         i.category_id,
         c.category_name,
         i.item_name,
         i.description,
         i.item_type,
         i.location,
         i.location_details,
         i.contact_info,
         i.item_date,
         i.image_url,
         i.status,
         i.created_at,
         u.name AS posted_by_name,
         u.email AS posted_by_email,
         (SELECT COUNT(*) FROM claims cl WHERE cl.item_id = i.item_id) AS claim_count
       FROM items i
       INNER JOIN categories c ON i.category_id = c.category_id
       INNER JOIN users u ON i.user_id = u.user_id
       ${whereClause}
       ORDER BY i.created_at DESC, i.item_id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM items i
       INNER JOIN users u ON i.user_id = u.user_id
       ${whereClause}`,
      params
    );

    return {
      items: rows,
      total: countRows[0].total,
    };
  },

  async findById(itemId) {
    const [rows] = await pool.query(
      `SELECT
         i.item_id,
         i.user_id,
         i.category_id,
         c.category_name,
         i.item_name,
         i.description,
         i.item_type,
         i.location,
         i.location_details,
         i.item_date,
         i.image_url,
         i.status,
         i.created_at,
         u.name AS posted_by_name
       FROM items i
       INNER JOIN categories c ON i.category_id = c.category_id
       INNER JOIN users u ON i.user_id = u.user_id
       WHERE i.item_id = ?
       LIMIT 1`,
      [itemId]
    );
    return rows[0] || null;
  },

  async findByUserId(userId) {
    const [rows] = await pool.query(
      `SELECT
         i.item_id,
         i.user_id,
         i.category_id,
         c.category_name,
         i.item_name,
         i.description,
         i.item_type,
         i.location,
         i.item_date,
         i.image_url,
         i.status,
         i.created_at,
         (SELECT COUNT(*) FROM claims cl WHERE cl.item_id = i.item_id AND cl.status = 'pending') AS pending_claims_count
       FROM items i
       INNER JOIN categories c ON i.category_id = c.category_id
       WHERE i.user_id = ?
       ORDER BY i.created_at DESC, i.item_id DESC`,
      [userId]
    );
    return rows;
  },

  async create({
    userId,
    categoryId,
    itemName,
    description,
    itemType,
    location,
    locationDetails = null,
    contactInfo = null,
    itemDate,
    imageUrl = null,
  }) {
    const [result] = await pool.query(
      `INSERT INTO items
         (user_id, category_id, item_name, description, item_type, location, location_details, contact_info, item_date, image_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')`,
      [userId, categoryId, itemName, description, itemType, location, locationDetails, contactInfo, itemDate, imageUrl]
    );
    return this.findById(result.insertId);
  },

  async update(itemId, { categoryId, itemName, description, itemType, location, locationDetails, contactInfo, itemDate, imageUrl, status }) {
    await pool.query(
      `UPDATE items
       SET category_id = ?,
           item_name = ?,
           description = ?,
           item_type = ?,
           location = ?,
           location_details = ?,
           contact_info = ?,
           item_date = ?,
           image_url = ?,
           status = ?
       WHERE item_id = ?`,
      [categoryId, itemName, description, itemType, location, locationDetails, contactInfo, itemDate, imageUrl, status, itemId]
    );
    return this.findById(itemId);
  },

  async updateStatus(itemId, status) {
    const [result] = await pool.query(
      'UPDATE items SET status = ? WHERE item_id = ?',
      [status, itemId]
    );
    if (result.affectedRows === 0) return null;
    return this.findById(itemId);
  },

  async deleteById(itemId) {
    const [result] = await pool.query('DELETE FROM items WHERE item_id = ?', [itemId]);
    return result.affectedRows > 0;
  },

  async getPublicStats() {
    const [rows] = await pool.query(
      `SELECT
         COUNT(*) AS total_items,
         SUM(CASE WHEN item_type = 'lost' THEN 1 ELSE 0 END) AS total_lost,
         SUM(CASE WHEN item_type = 'found' THEN 1 ELSE 0 END) AS total_found,
         SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) AS total_returned,
         SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS total_open
       FROM items`
    );
    const [userRows] = await pool.query('SELECT COUNT(*) AS total_users FROM users');
    return {
      total_items: Number(rows[0].total_items) || 0,
      total_lost: Number(rows[0].total_lost) || 0,
      total_found: Number(rows[0].total_found) || 0,
      total_returned: Number(rows[0].total_returned) || 0,
      total_open: Number(rows[0].total_open) || 0,
      total_users: Number(userRows[0].total_users) || 0,
    };
  },
};

module.exports = ItemModel;

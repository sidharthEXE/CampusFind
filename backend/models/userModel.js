const { pool } = require('../config/db');

const UserModel = {
  async findByEmail(email) {
    const [rows] = await pool.query(
      'SELECT user_id, name, email, password_hash, role, created_at FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    return rows[0] || null;
  },

  async findById(userId) {
    const [rows] = await pool.query(
      'SELECT user_id, name, email, role, created_at FROM users WHERE user_id = ? LIMIT 1',
      [userId]
    );
    return rows[0] || null;
  },

  async create({ name, email, passwordHash, role = 'student' }) {
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, role]
    );
    return this.findById(result.insertId);
  },

  async updateProfile(userId, { name, email }) {
    await pool.query(
      'UPDATE users SET name = ?, email = ? WHERE user_id = ?',
      [name, email, userId]
    );
    return this.findById(userId);
  },

  async updatePassword(userId, passwordHash) {
    await pool.query(
      'UPDATE users SET password_hash = ? WHERE user_id = ?',
      [passwordHash, userId]
    );
  },

  async findAll({ search = '', role = '', limit = 20, offset = 0 }) {
    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(u.name LIKE ? OR u.email LIKE ?)');
      const pattern = `%${search}%`;
      params.push(pattern, pattern);
    }

    if (role && ['student', 'admin'].includes(role)) {
      conditions.push('u.role = ?');
      params.push(role);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT
         u.user_id,
         u.name,
         u.email,
         u.role,
         u.created_at,
         (SELECT COUNT(*) FROM items i WHERE i.user_id = u.user_id) AS total_items,
         (SELECT COUNT(*) FROM claims c WHERE c.claimant_id = u.user_id) AS total_claims
       FROM users u
       ${whereClause}
       ORDER BY u.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM users u ${whereClause}`,
      params
    );

    return {
      users: rows,
      total: countRows[0].total,
    };
  },

  async deleteById(userId) {
    const [result] = await pool.query('DELETE FROM users WHERE user_id = ?', [userId]);
    return result.affectedRows > 0;
  },
};

module.exports = UserModel;

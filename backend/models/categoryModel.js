const { pool } = require('../config/db');

const CategoryModel = {
  async findAll() {
    const [rows] = await pool.query(
      `SELECT
         c.category_id,
         c.category_name,
         COUNT(CASE WHEN i.status = 'open' THEN 1 END) AS open_item_count
       FROM categories c
       LEFT JOIN items i ON c.category_id = i.category_id
       GROUP BY c.category_id, c.category_name
       ORDER BY c.category_id ASC`
    );
    return rows;
  },

  async findById(categoryId) {
    const [rows] = await pool.query(
      'SELECT category_id, category_name FROM categories WHERE category_id = ? LIMIT 1',
      [categoryId]
    );
    return rows[0] || null;
  },
};

module.exports = CategoryModel;

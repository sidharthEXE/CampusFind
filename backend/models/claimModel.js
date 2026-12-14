const { pool } = require('../config/db');

const ClaimModel = {
  async findById(claimId) {
    const [rows] = await pool.query(
      `SELECT
         cl.claim_id,
         cl.item_id,
         cl.claimant_id,
         cl.proof_description,
         cl.status,
         cl.reviewed_by,
         cl.admin_remarks,
         cl.created_at,
         cl.reviewed_at,
         cl.handover_at,
         i.item_name,
         i.item_type,
         i.location,
         i.item_date,
         i.image_url,
         i.status AS item_status,
         c.category_name,
         claimant.name AS claimant_name,
         claimant.email AS claimant_email,
         reviewer.name AS reviewer_name
       FROM claims cl
       INNER JOIN items i ON cl.item_id = i.item_id
       INNER JOIN categories c ON i.category_id = c.category_id
       INNER JOIN users claimant ON cl.claimant_id = claimant.user_id
       LEFT JOIN users reviewer ON cl.reviewed_by = reviewer.user_id
       WHERE cl.claim_id = ?
       LIMIT 1`,
      [claimId]
    );
    return rows[0] || null;
  },

  async findPendingByItemAndClaimant(itemId, claimantId) {
    const [rows] = await pool.query(
      `SELECT claim_id FROM claims
       WHERE item_id = ? AND claimant_id = ? AND status = 'pending'
       LIMIT 1`,
      [itemId, claimantId]
    );
    return rows[0] || null;
  },

  async create({ itemId, claimantId, proofDescription }) {
    const [result] = await pool.query(
      `INSERT INTO claims (item_id, claimant_id, proof_description, status)
       VALUES (?, ?, ?, 'pending')`,
      [itemId, claimantId, proofDescription]
    );
    return this.findById(result.insertId);
  },

  async findByClaimantId(claimantId) {
    const [rows] = await pool.query(
      `SELECT
         cl.claim_id,
         cl.item_id,
         cl.claimant_id,
         cl.proof_description,
         cl.status,
         cl.admin_remarks,
         cl.created_at,
         cl.reviewed_at,
         cl.handover_at,
         i.item_name,
         i.item_type,
         i.location,
         i.item_date,
         i.image_url,
         i.status AS item_status,
         c.category_name,
         reviewer.name AS reviewer_name
       FROM claims cl
       INNER JOIN items i ON cl.item_id = i.item_id
       INNER JOIN categories c ON i.category_id = c.category_id
       LEFT JOIN users reviewer ON cl.reviewed_by = reviewer.user_id
       WHERE cl.claimant_id = ?
       ORDER BY cl.created_at DESC, cl.claim_id DESC`,
      [claimantId]
    );
    return rows;
  },

  async findAllAdmin({ status = '', search = '', limit = 20, offset = 0 }) {
    const conditions = [];
    const params = [];

    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      conditions.push('cl.status = ?');
      params.push(status);
    }

    if (search) {
      conditions.push('(i.item_name LIKE ? OR claimant.name LIKE ? OR claimant.email LIKE ?)');
      const pattern = `%${search}%`;
      params.push(pattern, pattern, pattern);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT
         cl.claim_id,
         cl.item_id,
         cl.claimant_id,
         cl.proof_description,
         cl.status,
         cl.reviewed_by,
         cl.admin_remarks,
         cl.created_at,
         cl.reviewed_at,
         cl.handover_at,
         i.item_name,
         i.item_type,
         i.location,
         i.image_url,
         i.status AS item_status,
         c.category_name,
         claimant.name AS claimant_name,
         claimant.email AS claimant_email,
         reviewer.name AS reviewer_name
       FROM claims cl
       INNER JOIN items i ON cl.item_id = i.item_id
       INNER JOIN categories c ON i.category_id = c.category_id
       INNER JOIN users claimant ON cl.claimant_id = claimant.user_id
       LEFT JOIN users reviewer ON cl.reviewed_by = reviewer.user_id
       ${whereClause}
       ORDER BY
         CASE WHEN cl.status = 'pending' THEN 0 ELSE 1 END,
         cl.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM claims cl
       INNER JOIN items i ON cl.item_id = i.item_id
       INNER JOIN users claimant ON cl.claimant_id = claimant.user_id
       ${whereClause}`,
      params
    );

    return {
      claims: rows,
      total: countRows[0].total,
    };
  },

  async reviewClaim({ claimId, status, reviewerId, adminRemarks }) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [claims] = await connection.query(
        'SELECT claim_id, item_id, status FROM claims WHERE claim_id = ? FOR UPDATE',
        [claimId]
      );
      const claim = claims[0];
      if (!claim) {
        await connection.rollback();
        return { error: 'NOT_FOUND' };
      }

      if (claim.status !== 'pending') {
        await connection.rollback();
        return { error: 'ALREADY_REVIEWED' };
      }

      await connection.query(
        `UPDATE claims
         SET status = ?,
             reviewed_by = ?,
             admin_remarks = ?,
             reviewed_at = NOW()
         WHERE claim_id = ?`,
        [status, reviewerId, adminRemarks || null, claimId]
      );

      // Approving marks the item as 'claimed' (awaiting physical handover), NOT 'returned'.
      if (status === 'approved') {
        await connection.query(
          "UPDATE items SET status = 'claimed' WHERE item_id = ? AND status = 'open'",
          [claim.item_id]
        );
      }

      await connection.commit();
      return { claim: await this.findById(claimId) };
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  },

  async verifyHandover({ claimId, reviewerId, adminRemarks }) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [claims] = await connection.query(
        'SELECT claim_id, item_id, status, handover_at FROM claims WHERE claim_id = ? FOR UPDATE',
        [claimId]
      );
      const claim = claims[0];
      if (!claim) {
        await connection.rollback();
        return { error: 'NOT_FOUND' };
      }

      if (claim.status !== 'approved') {
        await connection.rollback();
        return { error: 'NOT_APPROVED' };
      }

      if (claim.handover_at) {
        await connection.rollback();
        return { error: 'ALREADY_HANDED_OVER' };
      }

      await connection.query(
        `UPDATE claims
         SET handover_at = NOW(),
             reviewed_by = COALESCE(?, reviewed_by),
             admin_remarks = COALESCE(NULLIF(?, ''), admin_remarks)
         WHERE claim_id = ?`,
        [reviewerId, adminRemarks || '', claimId]
      );

      await connection.query(
        "UPDATE items SET status = 'returned' WHERE item_id = ?",
        [claim.item_id]
      );

      await connection.commit();
      return { claim: await this.findById(claimId) };
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  },
};

module.exports = ClaimModel;

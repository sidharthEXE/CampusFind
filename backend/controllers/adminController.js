const { pool } = require('../config/db');
const UserModel = require('../models/userModel');
const ItemModel = require('../models/itemModel');
const ClaimModel = require('../models/claimModel');
const AppError = require('../utils/AppError');
const { isPositiveInt, parsePagination } = require('../utils/validators');

const AdminController = {
  async getDashboardStats(req, res, next) {
    try {
      const [[userStats]] = await pool.query(
        "SELECT COUNT(*) AS total_users, SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) AS total_students FROM users"
      );
      const [[itemStats]] = await pool.query(
        `SELECT
           COUNT(*) AS total_items,
           SUM(CASE WHEN item_type = 'lost' THEN 1 ELSE 0 END) AS total_lost_items,
           SUM(CASE WHEN item_type = 'found' THEN 1 ELSE 0 END) AS total_found_items,
           SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS open_items,
           SUM(CASE WHEN status = 'claimed' THEN 1 ELSE 0 END) AS claimed_items,
           SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) AS returned_items,
           SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closed_items
         FROM items`
      );
      const [[claimStats]] = await pool.query(
        `SELECT
           COUNT(*) AS total_claims,
           SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_claims,
           SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved_claims,
           SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected_claims,
           SUM(CASE WHEN handover_at IS NOT NULL THEN 1 ELSE 0 END) AS completed_handovers
         FROM claims`
      );
      const [categoryStats] = await pool.query(
        `SELECT
           c.category_name,
           COUNT(i.item_id) AS item_count,
           SUM(CASE WHEN i.item_type = 'lost' THEN 1 ELSE 0 END) AS lost_count,
           SUM(CASE WHEN i.item_type = 'found' THEN 1 ELSE 0 END) AS found_count
         FROM categories c
         LEFT JOIN items i ON c.category_id = i.category_id
         GROUP BY c.category_id, c.category_name
         ORDER BY item_count DESC, c.category_name ASC`
      );

      res.json({
        success: true,
        data: {
          stats: {
            total_users: Number(userStats.total_users) || 0,
            total_students: Number(userStats.total_students) || 0,
            total_items: Number(itemStats.total_items) || 0,
            total_lost_items: Number(itemStats.total_lost_items) || 0,
            total_found_items: Number(itemStats.total_found_items) || 0,
            open_items: Number(itemStats.open_items) || 0,
            claimed_items: Number(itemStats.claimed_items) || 0,
            returned_items: Number(itemStats.returned_items) || 0,
            closed_items: Number(itemStats.closed_items) || 0,
            total_claims: Number(claimStats.total_claims) || 0,
            pending_claims: Number(claimStats.pending_claims) || 0,
            approved_claims: Number(claimStats.approved_claims) || 0,
            rejected_claims: Number(claimStats.rejected_claims) || 0,
            completed_handovers: Number(claimStats.completed_handovers) || 0,
          },
          category_breakdown: categoryStats,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  async getUsers(req, res, next) {
    try {
      const { page, limit, offset } = parsePagination(req.query);
      const search = (req.query.search || '').trim();
      const role = (req.query.role || '').trim().toLowerCase();

      const { users, total } = await UserModel.findAll({ search, role, limit, offset });

      res.json({
        success: true,
        data: {
          users,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.max(1, Math.ceil(total / limit)),
          },
        },
      });
    } catch (err) {
      next(err);
    }
  },

  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;
      if (!isPositiveInt(id)) {
        return next(new AppError('Invalid user ID.', 400));
      }

      const targetId = Number(id);
      if (targetId === req.user.user_id) {
        return next(new AppError('You cannot delete your own administrator account.', 400));
      }

      const deleted = await UserModel.deleteById(targetId);
      if (!deleted) {
        return next(new AppError('User not found.', 404));
      }

      res.json({
        success: true,
        message: 'User deleted successfully.',
      });
    } catch (err) {
      next(err);
    }
  },

  async getItems(req, res, next) {
    try {
      const { page, limit, offset } = parsePagination(req.query);
      const search = (req.query.search || '').trim();
      const itemType = (req.query.type || req.query.item_type || '').trim().toLowerCase();
      const status = (req.query.status || '').trim().toLowerCase();
      const categoryId = req.query.category || req.query.category_id || '';
      const location = (req.query.location || '').trim();

      const { items, total } = await ItemModel.findAllAdmin({
        search,
        itemType,
        status,
        categoryId,
        location,
        limit,
        offset,
      });

      res.json({
        success: true,
        data: {
          items,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.max(1, Math.ceil(total / limit)),
          },
        },
      });
    } catch (err) {
      next(err);
    }
  },

  async updateItemStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!isPositiveInt(id)) {
        return next(new AppError('Invalid item ID.', 400));
      }
      if (!['open', 'claimed', 'returned', 'closed'].includes(status)) {
        return next(
          new AppError('Invalid status. Allowed values: open, claimed, returned, closed.', 400)
        );
      }

      const item = await ItemModel.updateStatus(Number(id), status);
      if (!item) {
        return next(new AppError('Item not found.', 404));
      }

      res.json({
        success: true,
        message: `Item status updated to "${status}".`,
        data: { item },
      });
    } catch (err) {
      next(err);
    }
  },

  async deleteItem(req, res, next) {
    try {
      const { id } = req.params;
      if (!isPositiveInt(id)) {
        return next(new AppError('Invalid item ID.', 400));
      }

      const deleted = await ItemModel.deleteById(Number(id));
      if (!deleted) {
        return next(new AppError('Item not found.', 404));
      }

      res.json({
        success: true,
        message: 'Item listing deleted successfully.',
      });
    } catch (err) {
      next(err);
    }
  },

  async getClaims(req, res, next) {
    try {
      const { page, limit, offset } = parsePagination(req.query);
      const status = (req.query.status || '').trim().toLowerCase();
      const search = (req.query.search || '').trim();

      const { claims, total } = await ClaimModel.findAllAdmin({
        status,
        search,
        limit,
        offset,
      });

      res.json({
        success: true,
        data: {
          claims,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.max(1, Math.ceil(total / limit)),
          },
        },
      });
    } catch (err) {
      next(err);
    }
  },

  async reviewClaim(req, res, next) {
    try {
      const { id } = req.params;
      const { status, admin_remarks: adminRemarks } = req.body;

      if (!isPositiveInt(id)) {
        return next(new AppError('Invalid claim ID.', 400));
      }
      if (!['approved', 'rejected'].includes(status)) {
        return next(new AppError('Review status must be "approved" or "rejected".', 400));
      }

      const result = await ClaimModel.reviewClaim({
        claimId: Number(id),
        status,
        reviewerId: req.user.user_id,
        adminRemarks: typeof adminRemarks === 'string' ? adminRemarks.trim() : null,
      });

      if (result.error === 'NOT_FOUND') {
        return next(new AppError('Claim not found.', 404));
      }
      if (result.error === 'ALREADY_REVIEWED') {
        return next(new AppError('This claim has already been reviewed.', 400));
      }

      res.json({
        success: true,
        message:
          status === 'approved'
            ? 'Claim approved. Please verify physical handover when the student collects the item.'
            : 'Claim rejected.',
        data: { claim: result.claim },
      });
    } catch (err) {
      next(err);
    }
  },

  async verifyHandover(req, res, next) {
    try {
      const { id } = req.params;
      const { admin_remarks: adminRemarks } = req.body || {};

      if (!isPositiveInt(id)) {
        return next(new AppError('Invalid claim ID.', 400));
      }

      const result = await ClaimModel.verifyHandover({
        claimId: Number(id),
        reviewerId: req.user.user_id,
        adminRemarks: typeof adminRemarks === 'string' ? adminRemarks.trim() : '',
      });

      if (result.error === 'NOT_FOUND') {
        return next(new AppError('Claim not found.', 404));
      }
      if (result.error === 'NOT_APPROVED') {
        return next(new AppError('Only approved claims can be marked as handed over.', 400));
      }
      if (result.error === 'ALREADY_HANDED_OVER') {
        return next(new AppError('Handover has already been recorded for this claim.', 400));
      }

      res.json({
        success: true,
        message: 'Handover verified. Item status has been updated to returned.',
        data: { claim: result.claim },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = AdminController;

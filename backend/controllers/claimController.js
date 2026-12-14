const ClaimModel = require('../models/claimModel');
const ItemModel = require('../models/itemModel');
const AppError = require('../utils/AppError');
const { isNonEmptyString, isPositiveInt } = require('../utils/validators');

const ClaimController = {
  async createClaim(req, res, next) {
    try {
      const { item_id: itemId, proof_description: proofDescription } = req.body;

      if (!isPositiveInt(itemId)) {
        return next(new AppError('Please select a valid item to claim.', 400));
      }
      if (!isNonEmptyString(proofDescription, 10, 3000)) {
        return next(
          new AppError('Please provide ownership proof details (at least 10 characters).', 400)
        );
      }

      const item = await ItemModel.findById(Number(itemId));
      if (!item) {
        return next(new AppError('The selected item does not exist.', 404));
      }
      if (item.item_type !== 'found') {
        return next(new AppError('Claims can only be submitted for found items.', 400));
      }
      if (item.status !== 'open') {
        return next(new AppError('This item is no longer open for claims.', 400));
      }
      if (item.user_id === req.user.user_id) {
        return next(new AppError('You cannot submit a claim for your own listing.', 400));
      }

      const existingPending = await ClaimModel.findPendingByItemAndClaimant(
        item.item_id,
        req.user.user_id
      );
      if (existingPending) {
        return next(
          new AppError('You already have a pending claim request for this item.', 409)
        );
      }

      const claim = await ClaimModel.create({
        itemId: item.item_id,
        claimantId: req.user.user_id,
        proofDescription: proofDescription.trim(),
      });

      res.status(201).json({
        success: true,
        message: 'Claim request submitted successfully. An administrator will review it shortly.',
        data: { claim },
      });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return next(
          new AppError('You already have a pending claim request for this item.', 409)
        );
      }
      next(err);
    }
  },

  async getMyClaims(req, res, next) {
    try {
      const claims = await ClaimModel.findByClaimantId(req.user.user_id);
      res.json({
        success: true,
        data: { claims },
      });
    } catch (err) {
      next(err);
    }
  },

  async getClaimById(req, res, next) {
    try {
      const { id } = req.params;
      if (!isPositiveInt(id)) {
        return next(new AppError('Invalid claim ID.', 400));
      }

      const claim = await ClaimModel.findById(Number(id));
      if (!claim) {
        return next(new AppError('Claim not found.', 404));
      }

      const isClaimant = claim.claimant_id === req.user.user_id;
      const isAdmin = req.user.role === 'admin';
      if (!isClaimant && !isAdmin) {
        return next(new AppError('You are not authorized to view this claim.', 403));
      }

      res.json({
        success: true,
        data: { claim },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = ClaimController;

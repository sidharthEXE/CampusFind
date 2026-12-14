const fs = require('fs');
const path = require('path');
const ItemModel = require('../models/itemModel');
const CategoryModel = require('../models/categoryModel');
const AppError = require('../utils/AppError');
const {
  isNonEmptyString,
  isPositiveInt,
  isValidDateString,
  parsePagination,
} = require('../utils/validators');

function removeUploadedFile(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return;
  const filename = path.basename(imageUrl);
  const fullPath = path.join(__dirname, '..', 'uploads', filename);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
}

const ItemController = {
  async getPublicStats(req, res, next) {
    try {
      const stats = await ItemModel.getPublicStats();
      res.json({
        success: true,
        data: { stats },
      });
    } catch (err) {
      next(err);
    }
  },

  async getItems(req, res, next) {
    try {
      const { page, limit, offset } = parsePagination(req.query);
      const search = (req.query.search || req.query.q || '').trim();
      const itemType = (req.query.type || req.query.item_type || '').trim().toLowerCase();
      const categoryId = req.query.category || req.query.category_id || '';
      const location = (req.query.location || '').trim();
      const date = (req.query.date || '').trim();

      if (categoryId && !isPositiveInt(categoryId)) {
        return next(new AppError('Invalid category filter.', 400));
      }
      if (date && !isValidDateString(date)) {
        return next(new AppError('Invalid date filter. Use YYYY-MM-DD format.', 400));
      }

      const { items, total } = await ItemModel.findPublic({
        search,
        itemType,
        categoryId,
        location,
        date,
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

  async getMyListings(req, res, next) {
    try {
      const items = await ItemModel.findByUserId(req.user.user_id);
      res.json({
        success: true,
        data: { items },
      });
    } catch (err) {
      next(err);
    }
  },

  async getItemById(req, res, next) {
    try {
      const { id } = req.params;
      if (!isPositiveInt(id)) {
        return next(new AppError('Invalid item ID.', 400));
      }

      const item = await ItemModel.findById(Number(id));
      if (!item) {
        return next(new AppError('Item not found.', 404));
      }

      res.json({
        success: true,
        data: { item },
      });
    } catch (err) {
      next(err);
    }
  },

  async createItem(req, res, next) {
    try {
      const {
        item_name: itemName,
        category_id: categoryId,
        item_type: itemType,
        description,
        location,
        location_details: locationDetails,
        contact_info: contactInfo,
        item_date: itemDate,
      } = req.body;

      if (!isNonEmptyString(itemName, 2, 150)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Item name must be between 2 and 150 characters.', 400));
      }
      if (!isPositiveInt(categoryId)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Please select a valid category.', 400));
      }
      if (!['lost', 'found'].includes(itemType)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Item type must be either "lost" or "found".', 400));
      }
      if (!isNonEmptyString(description, 10, 3000)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Description must be between 10 and 3000 characters.', 400));
      }
      if (!isNonEmptyString(location, 2, 150)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Campus location must be between 2 and 150 characters.', 400));
      }
      if (!isValidDateString(itemDate)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Please provide a valid date (YYYY-MM-DD).', 400));
      }

      const category = await CategoryModel.findById(Number(categoryId));
      if (!category) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Selected category does not exist.', 400));
      }

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

      const item = await ItemModel.create({
        userId: req.user.user_id,
        categoryId: Number(categoryId),
        itemName: itemName.trim(),
        description: description.trim(),
        itemType,
        location: location.trim(),
        locationDetails: typeof locationDetails === 'string' && locationDetails.trim() ? locationDetails.trim().slice(0, 255) : null,
        contactInfo: typeof contactInfo === 'string' && contactInfo.trim() ? contactInfo.trim().slice(0, 150) : null,
        itemDate,
        imageUrl,
      });

      res.status(201).json({
        success: true,
        message: 'Item reported successfully.',
        data: { item },
      });
    } catch (err) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      next(err);
    }
  },

  async updateItem(req, res, next) {
    try {
      const { id } = req.params;
      if (!isPositiveInt(id)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Invalid item ID.', 400));
      }

      const existing = await ItemModel.findById(Number(id));
      if (!existing) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Item not found.', 404));
      }

      const isOwner = existing.user_id === req.user.user_id;
      const isAdmin = req.user.role === 'admin';
      if (!isOwner && !isAdmin) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('You are not authorized to edit this item.', 403));
      }

      if (!isAdmin && ['claimed', 'returned'].includes(existing.status)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(
          new AppError('Items that are already claimed or returned cannot be edited.', 400)
        );
      }

      const itemName = req.body.item_name ?? existing.item_name;
      const categoryId = req.body.category_id ?? existing.category_id;
      const itemType = req.body.item_type ?? existing.item_type;
      const description = req.body.description ?? existing.description;
      const location = req.body.location ?? existing.location;
      const locationDetails =
        req.body.location_details !== undefined
          ? String(req.body.location_details).trim().slice(0, 255) || null
          : existing.location_details;
      const contactInfo =
        req.body.contact_info !== undefined
          ? String(req.body.contact_info).trim().slice(0, 150) || null
          : existing.contact_info ?? null;
      const itemDate = req.body.item_date
        ? String(req.body.item_date).slice(0, 10)
        : new Date(existing.item_date).toISOString().slice(0, 10);
      const status =
        isAdmin && req.body.status && ['open', 'claimed', 'returned', 'closed'].includes(req.body.status)
          ? req.body.status
          : !isAdmin && req.body.status === 'closed'
            ? 'closed'
            : existing.status;

      if (!isNonEmptyString(itemName, 2, 150)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Item name must be between 2 and 150 characters.', 400));
      }
      if (!isPositiveInt(categoryId)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Please select a valid category.', 400));
      }
      if (!['lost', 'found'].includes(itemType)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Item type must be "lost" or "found".', 400));
      }
      if (!isNonEmptyString(description, 10, 3000)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Description must be between 10 and 3000 characters.', 400));
      }
      if (!isNonEmptyString(location, 2, 150)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Campus location must be between 2 and 150 characters.', 400));
      }
      if (!isValidDateString(itemDate)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return next(new AppError('Please provide a valid date (YYYY-MM-DD).', 400));
      }

      let imageUrl = existing.image_url;
      if (req.file) {
        imageUrl = `/uploads/${req.file.filename}`;
        if (existing.image_url) {
          removeUploadedFile(existing.image_url);
        }
      }

      const updated = await ItemModel.update(existing.item_id, {
        categoryId: Number(categoryId),
        itemName: itemName.trim(),
        description: description.trim(),
        itemType,
        location: location.trim(),
        locationDetails,
        contactInfo,
        itemDate,
        imageUrl,
        status,
      });

      res.json({
        success: true,
        message: 'Item updated successfully.',
        data: { item: updated },
      });
    } catch (err) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      next(err);
    }
  },

  async deleteItem(req, res, next) {
    try {
      const { id } = req.params;
      if (!isPositiveInt(id)) {
        return next(new AppError('Invalid item ID.', 400));
      }

      const existing = await ItemModel.findById(Number(id));
      if (!existing) {
        return next(new AppError('Item not found.', 404));
      }

      const isOwner = existing.user_id === req.user.user_id;
      const isAdmin = req.user.role === 'admin';
      if (!isOwner && !isAdmin) {
        return next(new AppError('You are not authorized to delete this item.', 403));
      }

      await ItemModel.deleteById(existing.item_id);
      if (existing.image_url) {
        removeUploadedFile(existing.image_url);
      }

      res.json({
        success: true,
        message: 'Item deleted successfully.',
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = ItemController;

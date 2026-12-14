const CategoryModel = require('../models/categoryModel');

const CategoryController = {
  async getAllCategories(req, res, next) {
    try {
      const categories = await CategoryModel.findAll();
      res.json({
        success: true,
        data: { categories },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = CategoryController;

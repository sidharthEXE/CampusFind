const express = require('express');
const ItemController = require('../controllers/itemController');
const { authenticate } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/stats', ItemController.getPublicStats);
router.get('/search', ItemController.getItems);
router.get('/my-listings', authenticate, ItemController.getMyListings);

router.get('/', ItemController.getItems);
router.get('/:id', ItemController.getItemById);
router.post('/', authenticate, upload.single('image'), ItemController.createItem);
router.put('/:id', authenticate, upload.single('image'), ItemController.updateItem);
router.delete('/:id', authenticate, ItemController.deleteItem);

module.exports = router;

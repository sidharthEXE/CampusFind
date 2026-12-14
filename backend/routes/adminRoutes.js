const express = require('express');
const AdminController = require('../controllers/adminController');
const { authenticate, authorizeAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate, authorizeAdmin);

router.get('/dashboard', AdminController.getDashboardStats);

router.get('/users', AdminController.getUsers);
router.delete('/users/:id', AdminController.deleteUser);

router.get('/items', AdminController.getItems);
router.put('/items/:id/status', AdminController.updateItemStatus);
router.delete('/items/:id', AdminController.deleteItem);

router.get('/claims', AdminController.getClaims);
router.put('/claims/:id/review', AdminController.reviewClaim);
router.put('/claims/:id/handover', AdminController.verifyHandover);

module.exports = router;

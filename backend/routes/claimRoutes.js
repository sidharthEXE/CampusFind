const express = require('express');
const ClaimController = require('../controllers/claimController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.post('/', ClaimController.createClaim);
router.get('/my', ClaimController.getMyClaims);
router.get('/:id', ClaimController.getClaimById);

module.exports = router;

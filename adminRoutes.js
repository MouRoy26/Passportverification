const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, requireAdmin } = require('../middleware/auth');

router.post('/verify', verifyToken, requireAdmin, adminController.recordVerification);
router.post('/issue', verifyToken, requireAdmin, adminController.issuePassport);
router.get('/dashboard', verifyToken, requireAdmin, adminController.getDashboardStats);

module.exports = router;

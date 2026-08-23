const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.registerApplicant);
router.post('/login', authController.loginApplicant);
router.post('/admin/login', authController.loginAdmin);

module.exports = router;

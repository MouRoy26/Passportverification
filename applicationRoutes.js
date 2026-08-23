const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { verifyToken, requireApplicant, requireAdmin } = require('../middleware/auth');

// Applicant routes
router.post('/', verifyToken, requireApplicant, applicationController.submitApplication);
router.get('/mine', verifyToken, requireApplicant, applicationController.getMyApplications);

// Admin routes
router.get('/', verifyToken, requireAdmin, applicationController.getAllApplications);
router.patch('/:id/status', verifyToken, requireAdmin, applicationController.updateApplicationStatus);

// Shared (any authenticated user can view a single application they can access;
// for simplicity in this student project we just require a valid token)
router.get('/:id', verifyToken, applicationController.getApplicationById);

module.exports = router;

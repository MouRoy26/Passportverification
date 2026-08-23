const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { verifyToken, requireAdmin } = require('../middleware/auth');

router.post('/', verifyToken, requireAdmin, appointmentController.scheduleAppointment);
router.get('/', verifyToken, requireAdmin, appointmentController.getAllAppointments);
router.patch('/:id', verifyToken, requireAdmin, appointmentController.updateAppointmentStatus);

module.exports = router;

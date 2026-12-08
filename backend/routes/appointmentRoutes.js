const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentController = require('../controllers/appointmentController');

const router = express.Router();

router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  appointmentController.createAppointment
);
router.get('/doctor', authGuard, authorize('doctor'), appointmentController.getDoctorAppointments);
router.get('/my', authGuard, authorize('patient'), appointmentController.getMyAppointments);
router.patch('/:id/cancel', authGuard, appointmentController.cancelAppointment);
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  appointmentController.updateAppointmentStatus
);

module.exports = router;

const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const doctorController = require('../controllers/doctorController');

const router = express.Router();

router.get('/', doctorController.getDoctors);
router.patch('/:id', authGuard, authorize('doctor'), doctorController.toggleAvailability);

module.exports = router;

const express = require('express');

const router = express.Router();

router.use('/auth', require('./authRoutes'));
router.use('/doctors', require('./doctorRoutes'));
router.use('/appointments', require('./appointmentRoutes'));

module.exports = router;

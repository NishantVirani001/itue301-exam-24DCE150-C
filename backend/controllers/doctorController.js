const Doctor = require('../models/Doctor');
const httpError = require('../utils/httpError');

const getDoctors = async (req, res) => {
  const doctors = await Doctor.find();
  return res.json({ success: true, doctors });
};

const toggleAvailability = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    throw httpError(404, 'Doctor not found');
  }

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();

  return res.json({ success: true, doctor });
};

module.exports = { getDoctors, toggleAvailability };

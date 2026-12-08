const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');
const getDoctorForUser = require('../utils/getDoctorForUser');
const httpError = require('../utils/httpError');

const cache = new NodeCache({ stdTTL: 60, useClones: false });
const DOCTORS_CACHE_KEY = 'doctors:all';

const getDoctors = async (req, res) => {
  const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
  if (cachedDoctors !== undefined) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, doctors: cachedDoctors });
  }

  const doctors = await Doctor.find().lean();
  cache.set(DOCTORS_CACHE_KEY, doctors, 60);
  res.set('X-Cache', 'MISS');
  return res.json({ success: true, doctors });
};

const toggleAvailability = async (req, res) => {
  const doctor = await getDoctorForUser(req.user.id);
  if (doctor._id.toString() !== req.params.id) {
    throw httpError(403, 'You can only update your own availability');
  }

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  cache.del(DOCTORS_CACHE_KEY);

  return res.json({ success: true, doctor });
};

module.exports = { getDoctors, toggleAvailability };

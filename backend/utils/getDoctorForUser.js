const Doctor = require('../models/Doctor');
const User = require('../models/User');
const httpError = require('./httpError');

const getDoctorForUser = async (userId) => {
  const user = await User.findById(userId).select('name');
  if (!user) {
    throw httpError(401, 'Doctor account not found');
  }

  const doctor = await Doctor.findOne({ name: user.name });
  if (!doctor) {
    throw httpError(404, 'No doctor profile is linked to this account');
  }

  return doctor;
};

module.exports = getDoctorForUser;

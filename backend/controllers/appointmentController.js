const { randomBytes } = require('crypto');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const getDoctorForUser = require('../utils/getDoctorForUser');
const appointmentEvents = require('../events/appointmentEvents');
const httpError = require('../utils/httpError');

const createAppointment = async (req, res) => {
  const { doctorId, date: requestedDate, timeSlot } = req.body;
  const visitType = req.body.visitType === undefined ? 'in-person' : req.body.visitType;
  const parsedDate = new Date(requestedDate);
  const date = new Date(
    Date.UTC(parsedDate.getUTCFullYear(), parsedDate.getUTCMonth(), parsedDate.getUTCDate())
  );

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || doctor.isAvailable === false) {
    throw httpError(400, 'Doctor does not exist or is unavailable');
  }

  const existingAppointment = await Appointment.findOne({
    doctorId,
    date,
    timeSlot,
    status: { $ne: 'cancelled' },
  });
  if (existingAppointment) {
    throw httpError(409, 'This doctor already has an appointment at that time');
  }

  const appointmentNo = `MS${Date.now()}${randomBytes(8).toString('hex').toUpperCase()}`;
  const fee =
    visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;

  const appointment = await Appointment.create({
    appointmentNo,
    patientId: req.user.id,
    doctorId: doctor._id,
    date,
    timeSlot,
    visitType,
    fee,
  });

  appointmentEvents.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date,
    timeSlot,
  });

  return res.status(201).json({ success: true, appointment });
};

const getMyAppointments = async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');

  return res.json({ success: true, appointments });
};

const getDoctorAppointments = async (req, res) => {
  const doctor = await getDoctorForUser(req.user.id);
  const appointments = await Appointment.find({ doctorId: doctor._id })
    .sort({ date: 1, timeSlot: 1 })
    .populate('patientId', 'name')
    .populate('doctorId', 'name specialization');

  return res.json({ success: true, appointments });
};

const cancelAppointment = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    throw httpError(404, 'Appointment not found');
  }

  if (appointment.patientId.toString() !== req.user.id) {
    throw httpError(403, 'You cannot cancel this appointment');
  }

  if (appointment.status !== 'booked') {
    throw httpError(400, 'Only booked appointments can be cancelled');
  }

  appointment.status = 'cancelled';
  await appointment.save();

  return res.json({ success: true, appointment });
};

const updateAppointmentStatus = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    throw httpError(404, 'Appointment not found');
  }

  const doctor = await getDoctorForUser(req.user.id);
  if (!appointment.doctorId.equals(doctor._id)) {
    throw httpError(403, 'You can only update appointments assigned to you');
  }

  const statuses = ['booked', 'checked-in', 'in-consultation', 'completed'];
  const currentIndex = statuses.indexOf(appointment.status);
  const nextIndex = statuses.indexOf(req.body && req.body.status);
  if (currentIndex < 0 || nextIndex !== currentIndex + 1) {
    throw httpError(400, 'Appointment status must advance exactly one step');
  }

  appointment.status = statuses[nextIndex];
  await appointment.save();

  return res.json({ success: true, appointment });
};

module.exports = {
  createAppointment,
  getMyAppointments,
  getDoctorAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};

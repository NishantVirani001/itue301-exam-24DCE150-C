const mongoose = require('mongoose');

const timeSlots = new Set([
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
]);
const visitTypes = new Set(['in-person', 'video']);

const validateAppointment = (req, res, next) => {
  const body = req.body || {};
  const errors = [];

  if (!mongoose.isValidObjectId(body.doctorId)) {
    errors.push('doctorId must be a valid ObjectId');
  }

  const parsedDate = typeof body.date === 'string' ? new Date(body.date) : new Date(NaN);
  const datePrefix = typeof body.date === 'string' && body.date.match(/^(\d{4}-\d{2}-\d{2})(?:$|[T ])/);
  const calendarDate = datePrefix ? new Date(`${datePrefix[1]}T00:00:00.000Z`) : null;
  const hasValidCalendarDate =
    !calendarDate ||
    (!Number.isNaN(calendarDate.getTime()) && calendarDate.toISOString().slice(0, 10) === datePrefix[1]);

  if (Number.isNaN(parsedDate.getTime()) || !hasValidCalendarDate) {
    errors.push('date must be a valid date');
  } else {
    const requestedDay = Date.UTC(
      parsedDate.getUTCFullYear(),
      parsedDate.getUTCMonth(),
      parsedDate.getUTCDate()
    );
    const now = new Date();
    const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

    if (requestedDay < today) {
      errors.push('date cannot be in the past');
    }
  }

  if (!timeSlots.has(body.timeSlot)) {
    errors.push('timeSlot is invalid');
  }

  if (body.visitType !== undefined && !visitTypes.has(body.visitType)) {
    errors.push('visitType is invalid');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors });
  }

  return next();
};

module.exports = validateAppointment;

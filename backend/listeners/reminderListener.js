const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async (appointment) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const appointmentDate =
      appointment.date instanceof Date
        ? appointment.date.toISOString()
        : new Date(appointment.date).toISOString();
    console.log(
      `[REMINDER] done ${new Date().toISOString()} appointmentNo=${appointment.appointmentNo} doctor=${appointment.doctorName} date=${appointmentDate} timeSlot=${appointment.timeSlot}`
    );
  } catch (error) {
    console.error('[REMINDER] failed', error);
  }
});

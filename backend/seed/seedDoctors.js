const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const doctors = [
  {
    name: 'Dr. Meera Shah',
    specialization: 'Cardiology',
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: 'Dr. Arjun Desai',
    specialization: 'Dermatology',
    consultationFee: 900,
    isAvailable: true,
  },
  {
    name: 'Dr. Nisha Rao',
    specialization: 'Pediatrics',
    consultationFee: 800,
    isAvailable: false,
  },
  {
    name: 'Dr. Kabir Verma',
    specialization: 'Orthopedics',
    consultationFee: 1500,
    isAvailable: true,
  },
];

const doctorUser = {
  name: 'Dr. Meera Shah',
  email: 'doctor@medislot.com',
  phone: '9876543210',
  role: 'doctor',
};

const seedDoctors = async () => {
  const password = process.env.SEED_DOCTOR_PASSWORD;
  if (!password) {
    throw new Error('SEED_DOCTOR_PASSWORD must be set in backend/.env before seeding');
  }

  await connectDB();

  try {
    for (const doctor of doctors) {
      await Doctor.findOneAndUpdate(
        { name: doctor.name },
        { $set: doctor },
        { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await User.findOneAndUpdate(
      { email: doctorUser.email },
      { $set: { ...doctorUser, password: passwordHash } },
      { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
    );

    console.log(`Seeded ${doctors.length} doctors. Doctor login email: ${doctorUser.email}`);
  } finally {
    await mongoose.disconnect();
  }
};

seedDoctors().catch((error) => {
  console.error('Doctor seeding failed:', error.message);
  process.exitCode = 1;
});

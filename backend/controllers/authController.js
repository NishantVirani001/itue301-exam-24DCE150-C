const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const httpError = require('../utils/httpError');

const register = async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  const user = new User({ name, email, password, phone, role: 'patient' });

  await user.validate();
  user.password = await bcrypt.hash(password, 12);
  await user.save();

  return res.status(201).json({
    success: true,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
};

const login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw httpError(401, 'Invalid email or password');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw httpError(401, 'Invalid email or password');
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  const token = jwt.sign(
    { id: user._id.toString(), role: user.role },
    secret,
    { expiresIn: '1h', algorithm: 'HS256' }
  );

  return res.json({
    success: true,
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};

module.exports = { register, login };

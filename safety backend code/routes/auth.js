const express  = require('express');
const router   = express.Router();
const jwt      = require('jsonwebtoken');
const User     = require('../models/User');
const Teacher  = require('../models/Teacher');
const School   = require('../models/School');
const { protect } = require('../middleware/auth');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// POST /api/auth/register/teacher
router.post('/register/teacher', async (req, res) => {
  try {
    const { name, email, password, phone, location, subjects } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ message: 'An account already exists with this email' });
    const user = await User.create({ name, email, password, role: 'teacher' });
    await Teacher.create({ userId: user.id, phone: phone||'', location: location||'', subjects: subjects||[] });
    res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role, token: generateToken(user.id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/register/school
router.post('/register/school', async (req, res) => {
  try {
    const { name, email, password, institutionName, city, state, type, phone } = req.body;
    if (!name || !email || !password || !institutionName || !phone) {
      return res.status(400).json({ message: 'All required fields including mobile number must be filled' });
    }
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ message: 'An account already exists with this email' });
    const user = await User.create({ name, email, password, role: 'school' });
    await School.create({
      userId: user.id, institutionName, city: city||'', state: state||'',
      type: type||'school', phone, isVerified: false
    });
    res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role, token: generateToken(user.id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    const user = await User.findOne({ where: { email } });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role, token: generateToken(user.id) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me — verify token is still valid
router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

module.exports = router;

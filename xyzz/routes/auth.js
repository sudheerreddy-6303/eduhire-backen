const express  = require('express');
const router   = express.Router();
const jwt      = require('jsonwebtoken');
const User     = require('../models/User');
const Teacher  = require('../models/Teacher');
const School   = require('../models/School');
const Tutor    = require('../models/Tutor');
const { protect } = require('../middleware/auth');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const normalizeToArray = (val) => {
  if (Array.isArray(val)) return val.map(v => (typeof v === 'string' ? v.trim() : v)).filter(v => v !== '' && v != null);
  if (typeof val === 'string') return val.split(',').map(s => s.trim()).filter(Boolean);
  return [];
};

const safeJsonStringify = (val) => {
  try { return JSON.stringify(val); } catch { return null; }
};

// POST /api/auth/register/teacher
router.post('/register/teacher', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ message: 'An account already exists with this email' });
    const phone = req.body.phone ?? req.body.mobileNumber ?? req.body.contactNumber ?? '';
    const location = req.body.location ?? req.body.currentLocation ?? '';
    const subjects = normalizeToArray(req.body.subjects);
    const qualifications = normalizeToArray(req.body.qualifications ?? req.body.qualification);
    const preferredLocations = normalizeToArray(req.body.preferredLocations);
    const specialization = req.body.specialization ?? '';
    const certifications = req.body.certifications ?? '';
    const languagesKnown = req.body.languagesKnown ?? '';

    // `skills` in our DB is JSON array. Your TeacherRegister doesn't provide `skills`,
    // so we derive it from specialization/certifications/languages.
    const skillsInput = req.body.skills ?? [specialization, certifications, languagesKnown].filter(Boolean).join(',');
    const skills = normalizeToArray(skillsInput);

    const experience = Number(req.body.experience ?? req.body.totalExperience ?? 0) || 0;
    const relevantExperience = Number(req.body.relevantExperience ?? 0) || 0;
    const expectedSalary = req.body.expectedSalary ?? '';
    const resumeUrl = req.body.resumeUrl ?? req.body.resumeLink ?? null;

    // Your teachers table has a `bio` column; we store specialization there by default.
    const bio = req.body.bio ?? specialization ?? null;

    const gender = req.body.gender ?? null;
    const dateOfBirth = req.body.dateOfBirth ?? null;
    const currentRole = req.body.currentRole ?? null;
    const currentOrganization = req.body.currentOrganization ?? null;
    const currentSalary = req.body.currentSalary ? Number(req.body.currentSalary) : null;
    const noticePeriod = req.body.noticePeriod ? Number(req.body.noticePeriod) : null;
    const availableFrom = req.body.availableFrom ?? null;
    const workMode = req.body.workMode ?? null;
    const tutorType = req.body.tutorType ?? null;
    const teachingMode = req.body.teachingMode ?? null;
    const demoAvailable = req.body.demoAvailable ?? null;
    const demoLink = req.body.demoLink ?? null;

    const gradesHandling = normalizeToArray(req.body.gradesHandling);
    const boardsHandled = normalizeToArray(req.body.boardsHandled);
    const competitiveExams = normalizeToArray(req.body.competitiveExams);

    const languagesKnownArr = normalizeToArray(languagesKnown);
    const certificationsArr = normalizeToArray(certifications);

    const residentialPreference = req.body.residentialPreference ?? null;
    const relocationReady = req.body.relocationReady ?? null;
    const accommodationRequired = req.body.accommodationRequired ?? null;
    const aadhaarVerified = req.body.aadhaarVerified ?? null;

    const user = await User.create({ name, email, password, role: 'teacher' });
    const { password: _pw, ...rest } = req.body;
    await Teacher.create({
      userId: user.id,
      phone,
      location,
      bio,
      gender,
      dateOfBirth,
      specialization,
      relevantExperience,
      currentRole,
      currentOrganization,
      currentSalary,
      noticePeriod,
      availableFrom,
      workMode,
      tutorType,
      teachingMode,
      demoAvailable,
      demoLink,
      subjects,
      qualifications,
      skills,
      experience,
      gradesHandling,
      boardsHandled,
      competitiveExams,
      expectedSalary,
      preferredLocations,
      resumeUrl,
      languagesKnown: languagesKnownArr,
      certifications: certificationsArr,
      residentialPreference,
      relocationReady,
      accommodationRequired,
      aadhaarVerified,
      profileData: safeJsonStringify(rest)
    });
    res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role, token: generateToken(user.id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/register/school
router.post('/register/school', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const institutionName = req.body.institutionName ?? req.body.schoolName ?? req.body.institution ?? '';
    const city = req.body.city ?? req.body.location ?? '';
    const state = req.body.state ?? '';
    const type = req.body.type ?? req.body.institutionType ?? 'school';
    const phone = req.body.phone ?? req.body.contactNumber ?? req.body.mobileNumber ?? '';

    const allowedTypes = ['school', 'college', 'university', 'institute'];
    const normalizedType = allowedTypes.includes(type) ? type : 'school';

    if (!name || !email || !password || !institutionName || !phone) {
      return res.status(400).json({ message: 'All required fields including mobile number must be filled' });
    }
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ message: 'An account already exists with this email' });
    const user = await User.create({ name, email, password, role: 'school' });

    const { password: _pw, ...rest } = req.body;
    await School.create({
      userId: user.id,
      institutionName,
      city: city || '',
      state: state || '',
      type: normalizedType,
      phone,
      isVerified: false,
      profileData: safeJsonStringify(rest)
    });
    res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role, token: generateToken(user.id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/register/tutor
router.post('/register/tutor', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ message: 'An account already exists with this email' });

    const phone = req.body.phone ?? req.body.mobileNumber ?? req.body.contactNumber ?? '';
    const location = req.body.location ?? req.body.currentLocation ?? '';
    const subjects = normalizeToArray(req.body.subjects);
    const qualifications = normalizeToArray(req.body.qualifications ?? req.body.qualification);
    const skills = normalizeToArray(req.body.skills);
    const preferredLocations = normalizeToArray(req.body.preferredLocations);

    const experience = Number(req.body.experience ?? req.body.totalExperience ?? 0) || 0;
    const expectedSalary = req.body.expectedSalary ?? '';
    const resumeUrl = req.body.resumeUrl ?? req.body.resumeLink ?? null;
    const tutorType = req.body.tutorType ?? req.body.tutor_type ?? null;
    const teachingMode = req.body.teachingMode ?? req.body.teaching_mode ?? null;

    const user = await User.create({ name, email, password, role: 'tutor' });
    const { password: _pw, ...rest } = req.body;
    await Tutor.create({
      userId: user.id,
      phone,
      location,
      subjects,
      qualifications,
      skills,
      experience,
      preferredLocations,
      expectedSalary,
      resumeUrl,
      tutorType,
      teachingMode,
      profileData: safeJsonStringify(rest)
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

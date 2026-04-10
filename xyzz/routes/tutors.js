const express = require('express');
const router = express.Router();
const Tutor = require('../models/Tutor');
const TutorLead = require('../models/TutorLead');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// GET /api/tutors/profile
router.get('/profile', protect, authorize('tutor'), async (req, res) => {
  try {
    const tutor = await Tutor.findOne({
      where: { userId: req.user.id },
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
    });
    if (!tutor) return res.status(404).json({ message: 'Profile not found' });
    res.json(tutor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/tutors/profile
router.put('/profile', protect, authorize('tutor'), async (req, res) => {
  try {
    let tutor = await Tutor.findOne({ where: { userId: req.user.id } });
    const updateData = { ...req.body };

    // Keep behavior similar to teachers route: don't overwrite resumeUrl with undefined/null
    if (!updateData.resumeUrl) delete updateData.resumeUrl;

    if (!tutor) {
      tutor = await Tutor.create({ userId: req.user.id, ...updateData });
    } else {
      await tutor.update(updateData);
    }

    await tutor.reload({ include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] });
    res.json(tutor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/tutors/stats
router.get('/stats', protect, authorize('tutor'), async (req, res) => {
  try {
    const tutor = await Tutor.findOne({ where: { userId: req.user.id } });
    if (!tutor) return res.status(404).json({ message: 'Profile not found' });
    res.json({ profileViews: tutor.profileViews, isAvailable: tutor.isAvailable });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/tutors/requirements — public (used by `/tutor` page)
router.post('/requirements', async (req, res) => {
  try {
    const {
      parent_name,
      student_name,
      class_grade,
      board,
      subject,
      location,
      mode,
      preferred_time,
      budget,
      tutor_gender,
      experience_required,
      contact_number,
      notes,
      email,
      password,
    } = req.body;

    if (!parent_name || !class_grade || !board || !subject || !location || !contact_number || !email || !password) {
      return res.status(400).json({ message: 'Missing mandatory fields' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const emailNorm = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ where: { email: emailNorm } });
    if (existingUser && existingUser.role !== 'parent') {
      return res.status(400).json({ message: 'This email is already registered with a different role' });
    }

    let user = existingUser;
    if (!user) {
      user = await User.create({
        name: String(parent_name).trim(),
        email: emailNorm,
        password,
        role: 'parent',
      });
    }

    const lead = await TutorLead.create({
      userId: user.id,
      parent_name,
      student_name: student_name || null,
      class_grade,
      board,
      subject,
      location,
      mode: mode || null,
      preferred_time: preferred_time || null,
      budget: budget === '' || budget == null ? null : Number(budget),
      tutor_gender: tutor_gender || null,
      experience_required: experience_required === '' || experience_required == null ? null : Number(experience_required),
      contact_number,
      notes: notes || null,
    });

    return res.status(201).json(lead);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/tutors/my-requirements — parent accounts (tutor requirement posters)
router.get('/my-requirements', protect, authorize('parent'), async (req, res) => {
  try {
    const rows = await TutorLead.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
    });
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;


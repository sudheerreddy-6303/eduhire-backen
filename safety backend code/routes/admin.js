const express = require('express');
const router = express.Router();
const User = require('../models/User');
const School = require('../models/School');
const Teacher = require('../models/Teacher');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require admin role
// GET /api/admin/stats
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const [totalUsers, totalSchools, pendingSchools, verifiedSchools, totalTeachers, totalJobs, totalApplications] = await Promise.all([
      User.count(),
      School.count(),
      School.count({ where: { isVerified: false } }),
      School.count({ where: { isVerified: true } }),
      Teacher.count(),
      Job.count(),
      Application.count(),
    ]);
    res.json({ totalUsers, totalSchools, pendingSchools, verifiedSchools, totalTeachers, totalJobs, totalApplications });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/schools — all schools with user info
router.get('/schools', protect, authorize('admin'), async (req, res) => {
  try {
    const schools = await School.findAll({
      include: [{ model: User, as: 'user', attributes: ['name', 'email', 'createdAt'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(schools);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/schools/:id/verify — verify or unverify a school
router.put('/schools/:id/verify', protect, authorize('admin'), async (req, res) => {
  try {
    const { isVerified } = req.body;
    const school = await School.findByPk(req.params.id);
    if (!school) return res.status(404).json({ message: 'School not found' });
    await school.update({ isVerified });
    res.json({ message: `School ${isVerified ? 'verified' : 'unverified'} successfully`, school });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/teachers
router.get('/teachers', protect, authorize('admin'), async (req, res) => {
  try {
    const teachers = await Teacher.findAll({
      include: [{ model: User, as: 'user', attributes: ['name', 'email', 'createdAt'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/jobs
router.get('/jobs', protect, authorize('admin'), async (req, res) => {
  try {
    const jobs = await Job.findAll({
      include: [{ model: School, as: 'school', attributes: ['institutionName', 'city', 'isVerified'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.destroy();
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

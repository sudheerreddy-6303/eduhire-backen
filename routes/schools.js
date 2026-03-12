const express = require('express');
const router = express.Router();
const School = require('../models/School');
const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');
const { Op } = require('sequelize');
const { protect, authorize } = require('../middleware/auth');

router.get('/profile', protect, authorize('school'), async (req, res) => {
  try {
    const school = await School.findOne({
      where: { userId: req.user.id },
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
    });
    if (!school) return res.status(404).json({ message: 'Profile not found' });
    res.json(school);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/profile', protect, authorize('school'), async (req, res) => {
  try {
    let school = await School.findOne({ where: { userId: req.user.id } });
    if (!school) {
      school = await School.create({ userId: req.user.id, ...req.body });
    } else {
      await school.update(req.body);
    }
    await school.reload({ include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] });
    res.json(school);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/stats', protect, authorize('school'), async (req, res) => {
  try {
    const school = await School.findOne({ where: { userId: req.user.id } });
    if (!school) return res.status(404).json({ message: 'Profile not found' });

    const jobs = await Job.findAll({ where: { schoolId: school.id }, attributes: ['id'] });
    const jobIds = jobs.map(j => j.id);

    const [activeJobs, totalJobs, totalApplications, pending] = await Promise.all([
      Job.count({ where: { schoolId: school.id, status: 'active' } }),
      Job.count({ where: { schoolId: school.id } }),
      jobIds.length ? Application.count({ where: { jobId: { [Op.in]: jobIds } } }) : 0,
      jobIds.length ? Application.count({ where: { jobId: { [Op.in]: jobIds }, status: 'pending' } }) : 0,
    ]);

    res.json({ activeJobs, totalJobs, totalApplications, pending });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

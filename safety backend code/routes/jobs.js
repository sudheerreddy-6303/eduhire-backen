const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const Job = require('../models/Job');
const School = require('../models/School');
const { protect, authorize } = require('../middleware/auth');

// GET /api/jobs — public
router.get('/', async (req, res) => {
  try {
    const { subject, location, jobType, minSalary, maxSalary, search, page = 1, limit = 10 } = req.query;
    const where = { status: 'active' };
    if (subject) where.subject = { [Op.like]: `%${subject}%` };
    if (location) where.location = { [Op.like]: `%${location}%` };
    if (jobType) where.jobType = jobType;
    if (minSalary) where.salaryMin = { [Op.gte]: Number(minSalary) };
    if (maxSalary) where.salaryMax = { [Op.lte]: Number(maxSalary) };
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { subject: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }
    const offset = (Number(page) - 1) * Number(limit);
    const { count, rows: jobs } = await Job.findAndCountAll({
      where,
      include: [{ model: School, as: 'school', attributes: ['institutionName', 'city', 'state', 'logoUrl', 'isVerified'] }],
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset,
    });
    res.json({ jobs, total: count, page: Number(page), pages: Math.ceil(count / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// GET /api/jobs/school/myjobs — must be before /:id
router.get('/school/myjobs', protect, authorize('school'), async (req, res) => {
  try {
    const school = await School.findOne({ where: { userId: req.user.id } });
    if (!school) return res.status(404).json({ message: 'School profile not found' });
    if (!school.isVerified) return res.status(403).json({ message: 'Your school is pending admin verification.' });
    const jobs = await Job.findAll({ where: { schoolId: school.id }, order: [['createdAt', 'DESC']] });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/jobs/:id
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id, {
      include: [{ model: School, as: 'school', attributes: { exclude: ['userId'] } }]
    });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/jobs — verified school only
router.post('/', protect, authorize('school'), async (req, res) => {
  try {
    const school = await School.findOne({ where: { userId: req.user.id } });
    if (!school) return res.status(404).json({ message: 'School profile not found' });
    if (!school.isVerified) return res.status(403).json({ message: 'Your school must be verified by admin before posting jobs. Please wait for verification.' });
    const job = await Job.create({ ...req.body, schoolId: school.id, postedById: req.user.id });
    res.status(201).json(job);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/jobs/:id
router.put('/:id', protect, authorize('school'), async (req, res) => {
  try {
    const school = await School.findOne({ where: { userId: req.user.id } });
    if (!school?.isVerified) return res.status(403).json({ message: 'School not verified' });
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedById !== req.user.id) return res.status(403).json({ message: 'Not authorized' });
    await job.update(req.body);
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/jobs/:id
router.delete('/:id', protect, authorize('school'), async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedById !== req.user.id) return res.status(403).json({ message: 'Not authorized' });
    await job.destroy();
    res.json({ message: 'Job deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

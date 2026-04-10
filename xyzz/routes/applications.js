const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const Teacher = require('../models/Teacher');
const School = require('../models/School');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// POST — Teacher applies (must have resume)
router.post('/', protect, authorize('teacher'), async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;
    const teacher = await Teacher.findOne({ where: { userId: req.user.id } });
    if (!teacher) return res.status(404).json({ message: 'Teacher profile not found. Please complete your profile first.' });
    if (!teacher.resumeUrl) return res.status(400).json({ message: 'Please upload your resume before applying. Go to My Profile > Upload Resume.' });

    const existing = await Application.findOne({ where: { jobId, teacherId: teacher.id } });
    if (existing) return res.status(400).json({ message: 'You have already applied for this job.' });

    const application = await Application.create({ jobId, teacherId: teacher.id, applicantId: req.user.id, coverLetter });
    await Job.increment('applicationsCount', { where: { id: jobId } });
    res.status(201).json(application);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// GET — Teacher's own applications
router.get('/teacher', protect, authorize('teacher'), async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ where: { userId: req.user.id } });
    if (!teacher) return res.json([]);
    const applications = await Application.findAll({
      where: { teacherId: teacher.id },
      include: [{
        model: Job, as: 'job',
        include: [{ model: School, as: 'school', attributes: ['institutionName', 'city', 'logoUrl'] }]
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET — School views all applications for a job (with full teacher details)
router.get('/job/:jobId', protect, authorize('school'), async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: { jobId: req.params.jobId },
      include: [{
        model: Teacher, as: 'teacher',
        include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT — School updates application status
router.put('/:id/status', protect, authorize('school'), async (req, res) => {
  try {
    const { status, interviewDate, interviewNotes } = req.body;
    const application = await Application.findByPk(req.params.id);
    if (!application) return res.status(404).json({ message: 'Application not found' });
    await application.update({ status, interviewDate, interviewNotes });
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

// GET /applications/check/:jobId — teacher checks if already applied
router.get('/check/:jobId', protect, authorize('teacher'), async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ where: { userId: req.user.id } });
    if (!teacher) return res.json({ applied: false });
    const existing = await Application.findOne({ where: { jobId: req.params.jobId, teacherId: teacher.id } });
    res.json({ applied: !!existing, status: existing?.status || null });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const express = require('express');
const router = express.Router();
const Teacher = require('../models/Teacher');
const Application = require('../models/Application');
const User = require('../models/User');
const upload = require('../config/multer');
const { protect, authorize } = require('../middleware/auth');

router.get('/profile', protect, authorize('teacher'), async (req, res) => {
  try {
    const teacher = await Teacher.findOne({
      where: { userId: req.user.id },
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
    });
    if (!teacher) return res.status(404).json({ message: 'Profile not found' });
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/profile', protect, authorize('teacher'), async (req, res) => {
  try {
    let teacher = await Teacher.findOne({ where: { userId: req.user.id } });
    const updateData = { ...req.body };
    if (!updateData.resumeUrl) delete updateData.resumeUrl;
    if (!teacher) {
      teacher = await Teacher.create({ userId: req.user.id, ...updateData });
    } else {
      await teacher.update(updateData);
    }
    await teacher.reload({ include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] });
    res.json(teacher);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// POST /api/teachers/upload-resume
router.post('/upload-resume', protect, authorize('teacher'), upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const resumeUrl = `/uploads/resumes/${req.file.filename}`;
    let teacher = await Teacher.findOne({ where: { userId: req.user.id } });
    if (!teacher) {
      teacher = await Teacher.create({ userId: req.user.id, resumeUrl });
    } else {
      await teacher.update({ resumeUrl });
    }
    res.json({ resumeUrl, message: 'Resume uploaded successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

router.get('/stats', protect, authorize('teacher'), async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ where: { userId: req.user.id } });
    if (!teacher) return res.status(404).json({ message: 'Profile not found' });
    const [total, pending, interviews, accepted] = await Promise.all([
      Application.count({ where: { teacherId: teacher.id } }),
      Application.count({ where: { teacherId: teacher.id, status: 'pending' } }),
      Application.count({ where: { teacherId: teacher.id, status: 'interview' } }),
      Application.count({ where: { teacherId: teacher.id, status: 'accepted' } }),
    ]);
    res.json({ totalApplications: total, pending, interviews, accepted, profileViews: teacher.profileViews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

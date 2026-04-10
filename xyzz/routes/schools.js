const express = require('express');
const router = express.Router();
const School = require('../models/School');
const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');
const { Op } = require('sequelize');
const { protect, authorize } = require('../middleware/auth');

// GET /api/schools/profile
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

// PUT /api/schools/profile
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

// GET /api/schools/stats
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

// ==========================================
// ADDED: POST /api/schools/requirements
// ==========================================
router.post('/requirements', async (req, res) => {
    try {
        const formData = req.body;

        // Basic server-side validation for required fields
        if (!formData.institutionName || !formData.city || !formData.contactNumber || !formData.email || !formData.password) {
            return res.status(400).json({ message: "Missing mandatory fields" });
        }

        // Create a login account for this school email (so they can login later)
        const existingUser = await User.findOne({ where: { email: formData.email } });
        if (existingUser && existingUser.role !== 'school') {
          return res.status(400).json({ message: 'This email is already registered with a different role' });
        }

        let user = existingUser;
        if (!user) {
          user = await User.create({
            name: formData.contactPersonName || formData.institutionName || 'School User',
            email: formData.email,
            password: formData.password,
            role: 'school',
          });
        }

        // Ensure school profile exists (needed for /api/schools/profile, /api/schools/stats, etc.)
        const existingSchool = await School.findOne({ where: { userId: user.id } });
        if (!existingSchool) {
          await School.create({
            userId: user.id,
            institutionName: formData.institutionName,
            type: formData.institutionType || 'school',
            city: formData.city || '',
            phone: formData.contactNumber || '',
            isVerified: false,
            profileData: null,
          });
        }

        // Call the model to save data
        const result = await School.createRequirement(formData);

        res.status(201).json({ 
            message: "Requirement posted successfully", 
            requirementId: result.insertId 
        });

    } catch (error) {
        console.error("Error saving school requirement:", error);
        res.status(500).json({ message: "Failed to post requirement. Internal server error." });
    }
});

module.exports = router;
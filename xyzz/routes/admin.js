// const express = require('express');
// const router = express.Router();
// const User = require('../models/User');
// const School = require('../models/School');
// const Teacher = require('../models/Teacher');
// const Tutor = require('../models/Tutor');
// const Job = require('../models/Job');
// const Application = require('../models/Application');
// const { protect, authorize } = require('../middleware/auth');

// // All admin routes require admin role
// // GET /api/admin/stats
// router.get('/stats', protect, authorize('admin'), async (req, res) => {
//   try {
//     const [totalUsers, totalSchools, pendingSchools, verifiedSchools, totalTeachers, totalTutors, totalJobs, totalApplications] = await Promise.all([
//       User.count(),
//       School.count(),
//       School.count({ where: { isVerified: false } }),
//       School.count({ where: { isVerified: true } }),
//       Teacher.count(),
//       Tutor.count(),
//       Job.count(),
//       Application.count(),
//     ]);
//     res.json({ totalUsers, totalSchools, pendingSchools, verifiedSchools, totalTeachers, totalTutors, totalJobs, totalApplications });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// // GET /api/admin/schools — all schools with user info
// router.get('/schools', protect, authorize('admin'), async (req, res) => {
//   try {
//     const schools = await School.findAll({
//       include: [
//         { model: User, as: 'user', attributes: ['name', 'email', 'createdAt'] },
//         { model: Job, as: 'jobs', attributes: ['id', 'applicationsCount', 'status'] },
//       ],
//       order: [['createdAt', 'DESC']]
//     });
//     const enriched = schools.map((s) => {
//       const plain = s.toJSON();
//       const jobs = plain.jobs || [];
//       const totalJobs = jobs.length;
//       const activeJobs = jobs.filter((j) => j.status === 'active').length;
//       const totalApplications = jobs.reduce((sum, j) => sum + (j.applicationsCount || 0), 0);
//       return { ...plain, totalJobs, activeJobs, totalApplications };
//     });
//     res.json(enriched);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// // PUT /api/admin/schools/:id/verify — verify or unverify a school
// router.put('/schools/:id/verify', protect, authorize('admin'), async (req, res) => {
//   try {
//     const { isVerified } = req.body;
//     const school = await School.findByPk(req.params.id);
//     if (!school) return res.status(404).json({ message: 'School not found' });
//     await school.update({ isVerified });
//     res.json({ message: `School ${isVerified ? 'verified' : 'unverified'} successfully`, school });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// // GET /api/admin/teachers
// router.get('/teachers', protect, authorize('admin'), async (req, res) => {
//   try {
//     const teachers = await Teacher.findAll({
//       include: [{ model: User, as: 'user', attributes: ['name', 'email', 'createdAt'] }],
//       order: [['createdAt', 'DESC']]
//     });
//     res.json(teachers);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// // GET /api/admin/tutors
// router.get('/tutors', protect, authorize('admin'), async (req, res) => {
//   try {
//     const tutors = await Tutor.findAll({
//       include: [{ model: User, as: 'user', attributes: ['name', 'email', 'createdAt'] }],
//       order: [['createdAt', 'DESC']]
//     });
//     res.json(tutors);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// // GET /api/admin/jobs
// router.get('/jobs', protect, authorize('admin'), async (req, res) => {
//   try {
//     const jobs = await Job.findAll({
//       include: [{ model: School, as: 'school', attributes: ['institutionName', 'city', 'isVerified'] }],
//       order: [['createdAt', 'DESC']]
//     });
//     res.json(jobs);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// // DELETE /api/admin/users/:id
// router.delete('/users/:id', protect, authorize('admin'), async (req, res) => {
//   try {
//     const user = await User.findByPk(req.params.id);
//     if (!user) return res.status(404).json({ message: 'User not found' });
//     await user.destroy();
//     res.json({ message: 'User deleted' });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// module.exports = router;



const express = require('express');
const router = express.Router();
const User = require('../models/User');
const School = require('../models/School');
const Teacher = require('../models/Teacher');
const Tutor = require('../models/Tutor');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { sequelize } = require('../config/db');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require admin role
// GET /api/admin/stats
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const [totalUsers, totalSchools, pendingSchools, verifiedSchools, totalTeachers, totalTutors, totalJobs, totalApplications] = await Promise.all([
      User.count(),
      School.count(),
      School.count({ where: { isVerified: false } }),
      School.count({ where: { isVerified: true } }),
      Teacher.count(),
      Tutor.count(),
      Job.count(),
      Application.count(),
    ]);
    res.json({ totalUsers, totalSchools, pendingSchools, verifiedSchools, totalTeachers, totalTutors, totalJobs, totalApplications });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/schools — sourced from school_requirements
router.get('/schools', protect, authorize('admin'), async (req, res) => {
  try {
    const [rows] = await sequelize.query(`
      SELECT
        sr.id,
        sr.institution_name,
        sr.institution_type,
        sr.city,
        sr.contact_person_name,
        sr.contact_number,
        sr.email,
        sr.createdAt,
        sr.updatedAt,
        u.id AS user_id,
        u.name AS user_name,
        u.createdAt AS user_created_at,
        s.id AS school_id,
        s.userId AS school_user_id,
        s.isVerified AS school_is_verified,
        s.state AS school_state
      FROM School_Requirements sr
      LEFT JOIN users u ON u.email = sr.email
      LEFT JOIN schools s ON s.userId = u.id
      ORDER BY sr.createdAt DESC
    `);

    const schoolIds = [...new Set(rows.map((r) => r.school_id).filter(Boolean))];
    let statsBySchoolId = {};
    if (schoolIds.length) {
      const jobs = await Job.findAll({
        where: { schoolId: schoolIds },
        attributes: ['schoolId', 'status', 'applicationsCount']
      });
      statsBySchoolId = jobs.reduce((acc, j) => {
        const sid = j.schoolId;
        if (!acc[sid]) acc[sid] = { totalJobs: 0, activeJobs: 0, totalApplications: 0 };
        acc[sid].totalJobs += 1;
        if (j.status === 'active') acc[sid].activeJobs += 1;
        acc[sid].totalApplications += (j.applicationsCount || 0);
        return acc;
      }, {});
    }

    const enriched = rows.map((r) => {
      const stats = r.school_id ? (statsBySchoolId[r.school_id] || { totalJobs: 0, activeJobs: 0, totalApplications: 0 }) : { totalJobs: 0, activeJobs: 0, totalApplications: 0 };
      return {
        id: r.id,
        userId: r.school_user_id || r.user_id || null,
        institutionName: r.institution_name,
        type: r.institution_type,
        city: r.city,
        state: r.school_state || '',
        phone: r.contact_number || '',
        isVerified: !!r.school_is_verified,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        user: {
          name: r.contact_person_name || r.user_name || '',
          email: r.email || '',
          createdAt: r.user_created_at || r.createdAt
        },
        ...stats
      };
    });

    res.json(enriched);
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

// GET /api/admin/tutors
router.get('/tutors', protect, authorize('admin'), async (req, res) => {
  try {
    const tutors = await Tutor.findAll({
      include: [{ model: User, as: 'user', attributes: ['name', 'email', 'createdAt'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(tutors);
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

// ──────────────────────────────────────────────────────────────
// Get Single School Detail + school_requirements rows
// GET /api/admin/schools/:id
// ──────────────────────────────────────────────────────────────
router.get('/schools/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const schoolId = req.params.id;

    const school = await School.findByPk(schoolId, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'createdAt']
        },
        {
          model: Job,
          as: 'jobs',
          attributes: ['id', 'title', 'status', 'applicationsCount']
        }
      ]
    });

    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }

    const plainSchool = school.toJSON();
    const email = plainSchool.user?.email;

    let requirements = [];
    if (email) {
      const [rows] = await sequelize.query(
        `
          SELECT
            id,
            institution_name,
            institution_type,
            city,
            contact_person_name,
            contact_number,
            email,
            requirement_type,
            subject_required,
            grades,
            board,
            experience_required,
            salary_budget_min,
            salary_budget_max,
            joining_timeline,
            work_mode,
            residential,
            accommodation_provided,
            gender_preference,
            interview_mode,
            demo_required,
            number_of_positions,
            status,
            assigned_recruiter_name,
            notes,
            createdAt,
            updatedAt
          FROM School_Requirements
          WHERE email = ?
          ORDER BY createdAt DESC
        `,
        { replacements: [email] }
      );
      requirements = rows;
    }

    res.json({
      school: plainSchool,
      requirements
    });
  } catch (err) {
    console.error('Error fetching school detail:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

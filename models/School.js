const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

const School = sequelize.define('School', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, unique: true, references: { model: 'users', key: 'id' } },
  institutionName: { type: DataTypes.STRING(300), allowNull: false },
  type: { type: DataTypes.ENUM('school', 'college', 'university', 'institute'), defaultValue: 'school' },
  description: { type: DataTypes.TEXT },
  website: { type: DataTypes.STRING(300) },
  phone: { type: DataTypes.STRING(20) },
  address: { type: DataTypes.STRING(500) },
  city: { type: DataTypes.STRING(100) },
  state: { type: DataTypes.STRING(100) },
  pincode: { type: DataTypes.STRING(10) },
  establishedYear: { type: DataTypes.INTEGER },
  affiliationBoard: { type: DataTypes.STRING(200) },
  logoUrl: { type: DataTypes.STRING(500) },
  isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
  profileData: { type: DataTypes.TEXT },
}, { tableName: 'schools' });

School.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(School, { foreignKey: 'userId', as: 'schoolProfile' });

// =========================================================================
// ADDED: Custom Method to Handle the School Requirements Form Submission
// =========================================================================
School.createRequirement = async function(data) {
    // Convert grades array to a comma-separated string before saving
    const gradesString = Array.isArray(data.grades) ? data.grades.join(', ') : data.grades;

    const query = `
        INSERT INTO School_Requirements (
            institution_name, institution_type, city, contact_person_name, contact_number, 
            email, requirement_type, subject_required, grades, board, 
            experience_required, salary_budget_min, salary_budget_max, joining_timeline, 
            work_mode, residential, accommodation_provided, gender_preference, 
            interview_mode, demo_required, number_of_positions, status, 
            assigned_recruiter_name, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        data.institutionName, data.institutionType, data.city, data.contactPersonName, data.contactNumber,
        data.email, data.requirementType, data.subjectRequired, gradesString, data.board,
        data.experienceRequired || null, data.salaryBudgetMin || null, data.salaryBudgetMax || null, data.joiningTimeline,
        data.workMode, data.residential, data.accommodationProvided, data.genderPreference,
        data.interviewMode, data.demoRequired, data.numberOfPositions, data.status,
        data.assignedRecruiterName, data.notes
    ];

    try {
        // Using sequelize.query instead of a separate pool keeps connections clean!
        const [result] = await sequelize.query(query, {
            replacements: values
        });
        return result;
    } catch (error) {
        throw error;
    }
};

module.exports = School;
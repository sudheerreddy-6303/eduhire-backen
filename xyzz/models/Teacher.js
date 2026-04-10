const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

const Teacher = sequelize.define('Teacher', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, unique: true, references: { model: 'users', key: 'id' } },
  phone: { type: DataTypes.STRING(20) },
  location: { type: DataTypes.STRING(200) },
  gender: { type: DataTypes.STRING(20) },
  dateOfBirth: { type: DataTypes.DATEONLY },
  bio: { type: DataTypes.TEXT },

  // TeacherRegister form fields (stored as real columns)
  specialization: { type: DataTypes.STRING(250) },
  relevantExperience: { type: DataTypes.INTEGER, defaultValue: 0 },
  currentRole: { type: DataTypes.STRING(150) },
  currentOrganization: { type: DataTypes.STRING(250) },
  currentSalary: { type: DataTypes.INTEGER },
  noticePeriod: { type: DataTypes.INTEGER },
  availableFrom: { type: DataTypes.DATEONLY },
  workMode: { type: DataTypes.STRING(50) },
  tutorType: { type: DataTypes.STRING(100) },
  teachingMode: { type: DataTypes.STRING(50) },
  demoAvailable: { type: DataTypes.STRING(10) },
  demoLink: { type: DataTypes.STRING(500) },

  // Stored as JSON strings in MySQL
  subjects: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('subjects')); } catch { return []; } },
    set(val) { this.setDataValue('subjects', JSON.stringify(val || [])); }
  },
  qualifications: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('qualifications')); } catch { return []; } },
    set(val) { this.setDataValue('qualifications', JSON.stringify(val || [])); }
  },
  experience: { type: DataTypes.INTEGER, defaultValue: 0 },

  gradesHandling: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('gradesHandling')); } catch { return []; } },
    set(val) { this.setDataValue('gradesHandling', JSON.stringify(val || [])); }
  },
  boardsHandled: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('boardsHandled')); } catch { return []; } },
    set(val) { this.setDataValue('boardsHandled', JSON.stringify(val || [])); }
  },
  competitiveExams: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('competitiveExams')); } catch { return []; } },
    set(val) { this.setDataValue('competitiveExams', JSON.stringify(val || [])); }
  },

  skills: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('skills')); } catch { return []; } },
    set(val) { this.setDataValue('skills', JSON.stringify(val || [])); }
  },

  languagesKnown: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('languagesKnown')); } catch { return []; } },
    set(val) { this.setDataValue('languagesKnown', JSON.stringify(val || [])); }
  },
  certifications: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('certifications')); } catch { return []; } },
    set(val) { this.setDataValue('certifications', JSON.stringify(val || [])); }
  },

  residentialPreference: { type: DataTypes.STRING(100) },
  relocationReady: { type: DataTypes.STRING(10) },
  accommodationRequired: { type: DataTypes.STRING(10) },
  aadhaarVerified: { type: DataTypes.STRING(10) },

  resumeUrl: { type: DataTypes.STRING(500) },
  profileViews: { type: DataTypes.INTEGER, defaultValue: 0 },
  isAvailable: { type: DataTypes.BOOLEAN, defaultValue: true },
  expectedSalary: { type: DataTypes.STRING(100) },
  preferredLocations: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('preferredLocations')); } catch { return []; } },
    set(val) { this.setDataValue('preferredLocations', JSON.stringify(val || [])); }
  },
  profileData: { type: DataTypes.TEXT },
}, { tableName: 'teachers' });

// Associations
Teacher.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(Teacher, { foreignKey: 'userId', as: 'teacherProfile' });

module.exports = Teacher;

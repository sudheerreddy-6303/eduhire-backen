const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

const Tutor = sequelize.define('Tutor', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, unique: true, references: { model: 'users', key: 'id' } },
  phone: { type: DataTypes.STRING(20) },
  location: { type: DataTypes.STRING(200) },
  bio: { type: DataTypes.TEXT },

  // Stored as JSON strings in MySQL
  subjects: {
    type: DataTypes.TEXT,
    defaultValue: '[]',
    get() {
      try { return JSON.parse(this.getDataValue('subjects')); } catch { return []; }
    },
    set(val) { this.setDataValue('subjects', JSON.stringify(val || [])); }
  },
  qualifications: {
    type: DataTypes.TEXT,
    defaultValue: '[]',
    get() {
      try { return JSON.parse(this.getDataValue('qualifications')); } catch { return []; }
    },
    set(val) { this.setDataValue('qualifications', JSON.stringify(val || [])); }
  },
  skills: {
    type: DataTypes.TEXT,
    defaultValue: '[]',
    get() {
      try { return JSON.parse(this.getDataValue('skills')); } catch { return []; }
    },
    set(val) { this.setDataValue('skills', JSON.stringify(val || [])); }
  },

  experience: { type: DataTypes.INTEGER, defaultValue: 0 },
  tutorType: { type: DataTypes.STRING(100) },      // e.g. Home Tutor / Coaching Faculty
  teachingMode: { type: DataTypes.STRING(50) },    // e.g. Offline / Online / Hybrid

  resumeUrl: { type: DataTypes.STRING(500) },
  profileViews: { type: DataTypes.INTEGER, defaultValue: 0 },
  isAvailable: { type: DataTypes.BOOLEAN, defaultValue: true },
  expectedSalary: { type: DataTypes.STRING(100) },
  preferredLocations: {
    type: DataTypes.TEXT,
    defaultValue: '[]',
    get() {
      try { return JSON.parse(this.getDataValue('preferredLocations')); } catch { return []; }
    },
    set(val) { this.setDataValue('preferredLocations', JSON.stringify(val || [])); }
  },

  // Fallback store for any extra registration fields
  profileData: { type: DataTypes.TEXT },
}, { tableName: 'tutors' });

Tutor.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(Tutor, { foreignKey: 'userId', as: 'tutorProfile' });

module.exports = Tutor;


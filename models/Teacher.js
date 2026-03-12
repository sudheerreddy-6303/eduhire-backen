const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

const Teacher = sequelize.define('Teacher', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, unique: true, references: { model: 'users', key: 'id' } },
  phone: { type: DataTypes.STRING(20) },
  location: { type: DataTypes.STRING(200) },
  bio: { type: DataTypes.TEXT },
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
  skills: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('skills')); } catch { return []; } },
    set(val) { this.setDataValue('skills', JSON.stringify(val || [])); }
  },
  resumeUrl: { type: DataTypes.STRING(500) },
  profileViews: { type: DataTypes.INTEGER, defaultValue: 0 },
  isAvailable: { type: DataTypes.BOOLEAN, defaultValue: true },
  expectedSalary: { type: DataTypes.STRING(100) },
  preferredLocations: { type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('preferredLocations')); } catch { return []; } },
    set(val) { this.setDataValue('preferredLocations', JSON.stringify(val || [])); }
  },
}, { tableName: 'teachers' });

// Associations
Teacher.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(Teacher, { foreignKey: 'userId', as: 'teacherProfile' });

module.exports = Teacher;

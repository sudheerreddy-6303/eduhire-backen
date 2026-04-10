const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const Job = require('./Job');
const Teacher = require('./Teacher');
const User = require('./User');

const Application = sequelize.define('Application', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  jobId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'jobs', key: 'id' } },
  teacherId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'teachers', key: 'id' } },
  applicantId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
  coverLetter: { type: DataTypes.TEXT },
  status: {
    type: DataTypes.ENUM('pending', 'reviewed', 'shortlisted', 'interview', 'accepted', 'rejected'),
    defaultValue: 'pending'
  },
  interviewDate: { type: DataTypes.DATEONLY },
  interviewNotes: { type: DataTypes.TEXT },
}, {
  tableName: 'applications',
  indexes: [{ unique: true, fields: ['jobId', 'teacherId'] }]
});

Application.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });
Application.belongsTo(Teacher, { foreignKey: 'teacherId', as: 'teacher' });
Application.belongsTo(User, { foreignKey: 'applicantId', as: 'applicant' });
Job.hasMany(Application, { foreignKey: 'jobId', as: 'applications' });
Teacher.hasMany(Application, { foreignKey: 'teacherId', as: 'applications' });

module.exports = Application;

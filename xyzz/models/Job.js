const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const School = require('./School');
const User = require('./User');

const Job = sequelize.define('Job', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  schoolId:    { type: DataTypes.INTEGER, allowNull: false, references: { model: 'schools', key: 'id' } },
  postedById:  { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users',   key: 'id' } },
  title:       { type: DataTypes.STRING(300), allowNull: false },
  subject:     { type: DataTypes.STRING(150), allowNull: false },
  classGrade:  { type: DataTypes.STRING(100) }, // e.g. "5 - 7", "11 - 12", "All Classes"
  description: { type: DataTypes.TEXT, allowNull: false },
  requirements: {
    type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('requirements')); } catch { return []; } },
    set(val) { this.setDataValue('requirements', JSON.stringify(val || [])); }
  },
  responsibilities: {
    type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('responsibilities')); } catch { return []; } },
    set(val) { this.setDataValue('responsibilities', JSON.stringify(val || [])); }
  },
  qualificationsRequired: {
    type: DataTypes.TEXT, defaultValue: '[]',
    get() { try { return JSON.parse(this.getDataValue('qualificationsRequired')); } catch { return []; } },
    set(val) { this.setDataValue('qualificationsRequired', JSON.stringify(val || [])); }
  },
  location:            { type: DataTypes.STRING(200), allowNull: false },
  jobType:             { type: DataTypes.ENUM('Full-time','Part-time','Contract','Temporary'), defaultValue: 'Full-time' },
  salaryMin:           { type: DataTypes.INTEGER },
  salaryMax:           { type: DataTypes.INTEGER },
  experienceRequired:  { type: DataTypes.INTEGER, defaultValue: 0 },
  applicationDeadline: { type: DataTypes.DATEONLY },
  vacancies:           { type: DataTypes.INTEGER, defaultValue: 1 },
  status:              { type: DataTypes.ENUM('active','closed','draft'), defaultValue: 'active' },
  applicationsCount:   { type: DataTypes.INTEGER, defaultValue: 0 },
}, { tableName: 'jobs' });

Job.belongsTo(School, { foreignKey: 'schoolId', as: 'school' });
Job.belongsTo(User,   { foreignKey: 'postedById', as: 'postedBy' });
School.hasMany(Job,   { foreignKey: 'schoolId', as: 'jobs' });

module.exports = Job;

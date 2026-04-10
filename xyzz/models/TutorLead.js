const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

// Stores "Post a Tutor Requirement" leads from the `/tutor` page.
const TutorLead = sequelize.define('TutorLead', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

  userId: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'users', key: 'id' } },

  parent_name: { type: DataTypes.STRING(200), allowNull: false },
  student_name: { type: DataTypes.STRING(200), allowNull: true },

  class_grade: { type: DataTypes.STRING(150), allowNull: false },
  board: { type: DataTypes.STRING(80), allowNull: false },
  subject: { type: DataTypes.TEXT, allowNull: false },

  location: { type: DataTypes.STRING(200), allowNull: false },
  mode: { type: DataTypes.STRING(50), allowNull: true },
  preferred_time: { type: DataTypes.STRING(50), allowNull: true },

  budget: { type: DataTypes.INTEGER, allowNull: true },
  tutor_gender: { type: DataTypes.STRING(50), allowNull: true },
  experience_required: { type: DataTypes.INTEGER, allowNull: true },

  contact_number: { type: DataTypes.STRING(30), allowNull: false },
  notes: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'tutor_requirements',
});

TutorLead.belongsTo(User, { foreignKey: 'userId', as: 'account' });

module.exports = TutorLead;


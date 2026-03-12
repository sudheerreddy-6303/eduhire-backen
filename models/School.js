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
}, { tableName: 'schools' });

School.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(School, { foreignKey: 'userId', as: 'schoolProfile' });

module.exports = School;

const { Sequelize } = require('sequelize');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME     || 'eduhire',
  process.env.DB_USER     || 'root',
  process.env.DB_PASSWORD || '123456',
  {
    host:    process.env.DB_HOST || 'localhost',
    port:    process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false,
    pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
    define: { timestamps: true, underscored: false }
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL connected');

    // Sync all models (alter:true adds new columns without dropping data)
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced');

    // Auto-create admin account if it doesn't exist
    await ensureAdmin();

  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

const ensureAdmin = async () => {
  try {
    // Must require AFTER sync so tables already exist
    const User = require('../models/User');

    const existing = await User.findOne({ where: { role: 'admin' } });
    if (!existing) {
      await User.create({
        name:     'AcadHR Admin',
        email:    process.env.ADMIN_EMAIL    || 'admin@eduhire.com',
        password: process.env.ADMIN_PASSWORD || 'admin123',
        role:     'admin'
      });
      console.log('✅ Admin account created  →  admin@eduhire.com / admin123');
    } else {
      console.log(`ℹ️  Admin already exists  →  ${existing.email}`);
    }
  } catch (err) {
    console.error('⚠️  Could not create admin:', err.message);
  }
};

module.exports = { sequelize, connectDB };

require('dotenv').config({ path: '../.env' });
const { connectDB } = require('../config/db');
const User = require('../models/User');

const createAdmin = async () => {
  await connectDB();
  const [admin, created] = await User.findOrCreate({
    where: { email: 'admin@eduhire.com' },
    defaults: { name: 'EduHire Admin', email: 'admin@eduhire.com', password: 'admin123', role: 'admin' }
  });
  if (created) {
    console.log('✅ Admin created: admin@eduhire.com / admin123');
  } else {
    console.log('ℹ️  Admin already exists: admin@eduhire.com');
  }
  process.exit(0);
};
createAdmin().catch(err => { console.error(err); process.exit(1); });

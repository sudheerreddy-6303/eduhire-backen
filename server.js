const express = require('express');
const cors    = require('cors');
const dotenv  = require('dotenv');
const path    = require('path');
const { connectDB } = require('./config/db');

dotenv.config();

// Import models to register associations BEFORE sync
require('./models/User');
require('./models/Teacher');
require('./models/School');
require('./models/Job');
require('./models/Application');

const app = express();

// ── CORS — allow every origin (Netlify, Vercel, localhost, mobile) ──
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (Postman, mobile apps, curl)
    // and all browser origins without restriction
    callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

app.use(cors(corsOptions));

// Handle preflight OPTIONS for all routes
app.options('*', cors(corsOptions));

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/jobs',         require('./routes/jobs'));
app.use('/api/teachers',     require('./routes/teachers'));
app.use('/api/schools',      require('./routes/schools'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/admin',        require('./routes/admin'));

app.get('/', (req, res) => res.json({ message: 'AcadHR API Running ✅' }));

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
});

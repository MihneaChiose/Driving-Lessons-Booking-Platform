// backend/server.js
require('dotenv').config();

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required. Set it in backend/.env before starting the server.');
}
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 5000;
const schoolRoutes = require('./routes/school');
const instructorRoutes = require('./routes/instructor');
const studentRoutes = require('./routes/student');
const bookingsRoutes = require('./routes/bookings');


// Middleware
app.use(cors());
app.use(express.json());

// Rute
app.use('/api/auth', authRoutes);
app.use('/api/school', schoolRoutes);
app.use('/api/instructor', instructorRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/bookings', bookingsRoutes);


// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend DriveLink funcțional!' });
});

// Pornire server
app.listen(PORT, () => {
  console.log(`✅ Backend rulează pe http://localhost:${PORT}`);
  console.log(`📁 Baza de date: ${__dirname}/drivelink.db`);
});
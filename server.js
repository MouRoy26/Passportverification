// =====================================================================
// Passport Automation System - Application Tier Entry Point
// =====================================================================
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// ---- Global middleware -----------------------------------------------
app.use(cors());
app.use(express.json());

// ---- Serve the frontend (presentation tier) statically ---------------
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---- API routes --------------------------------------------------------
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/admin', adminRoutes);

// ---- Health check -------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Passport Automation API is running.' });
});

// ---- 404 handler ---------------------------------------------------------
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// ---- Global error handler -------------------------------------------------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Passport Automation server running on http://localhost:${PORT}`);
});

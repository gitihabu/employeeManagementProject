/**
 * Express application entry point.
 * Connects to MongoDB, configures middleware, exposes uploaded files, registers API route groups and starts the server.
 */
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const onboardingRoutes = require('./routes/onboardingRoutes');
const profileRoutes = require('./routes/profileRoutes');
const visaRoutes = require('./routes/visaRoutes');
const hrRoutes = require('./routes/hrRoutes');

// Connect to MongoDB before registering routes so database operations are available.
connectDB();

// Create the Express app instance. Every middleware and route below is attached to this object.
const app = express();

// Allow the Vite frontend to call the API from a different port during local development.
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
// Parse incoming JSON request bodies, such as login credentials or review feedback.
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
// Make uploaded files publicly readable for browser preview/download links.
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check used to confirm the backend is running.
app.get('/api/health', (req, res) => res.json({ message: 'Employee Management API is running.' }));
// Register feature route groups. Keeping routes separate makes the backend easier to maintain.
app.use('/api/auth', authRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/visa', visaRoutes);
app.use('/api/hr', hrRoutes);

// Runs when no route matched the request.
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));

// Central error handler. asyncHandler forwards controller errors here.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error.' });
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));

const express = require('express');
const cors = require('cors');
const { initializeDemoData } = require('./db');
require('dotenv').config();
const path = require('path');

const authRoutes = require('./routes/auth_simple');
const userRoutes = require('./routes/users_simple');
const expenseRoutes = require('./routes/expenses_simple');
const ocrRoutes = require('./routes/ocr_simple');
const countryRoutes = require('./routes/countries_simple');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/ocr', ocrRoutes);
app.use('/api/countries', countryRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// Initialize demo data
initializeDemoData().then(() => {
  console.log('Demo data initialization complete');
}).catch(err => {
  console.error('Error initializing demo data:', err);
});

// Start server
const PORT = process.env.PORT || 5010;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Admin: admin@demo.com / admin123');
  console.log('Manager: manager@demo.com / manager123');
  console.log('Employee: employee@demo.com / employee123');
});


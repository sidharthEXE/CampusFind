const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testConnection } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const itemRoutes = require('./routes/itemRoutes');
const claimRoutes = require('./routes/claimRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded item photographs
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await testConnection();
    res.json({ success: true, message: 'Campus Lost-and-Found API is healthy.', db: 'connected' });
  } catch (err) {
    res.status(503).json({
      success: false,
      message: 'API running, but database connection failed.',
      db: 'disconnected',
    });
  }
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

if (require.main === module) {
  app.listen(PORT, async () => {
    console.log(`Campus Lost-and-Found Backend running on http://localhost:${PORT}`);
    try {
      await testConnection();
      console.log('Connected to MySQL database successfully.');
    } catch (err) {
      console.warn(
        'Warning: Could not connect to MySQL on startup. Verify .env credentials and MySQL service:',
        err.message
      );
    }
  });
}

module.exports = app;

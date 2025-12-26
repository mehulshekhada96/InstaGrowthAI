const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const { connectRedis } = require('./config/redis');
const { connectDatabase } = require('./config/database');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');
const { startTokenRefreshCron } = require('./services/tokenManager');
const { startComplianceCrons } = require('./services/complianceCron');

// Import routes
const authRoutes = require('./routes/auth');
const accountRoutes = require('./routes/accounts');
const contentRoutes = require('./routes/content');
const schedulerRoutes = require('./routes/scheduler');
const analyticsRoutes = require('./routes/analytics');
const monetizationRoutes = require('./routes/monetization');
const instagramAuthRoutes = require('./routes/instagramAuth');
const complianceRoutes = require('./routes/compliance');
const instagramRoutes = require('./routes/instagram');
const postsRoutes = require('./routes/posts');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
const { securityHeaders, sanitizeInput, requestLogger, apiLimiter, authLimiter } = require('./middleware/security');
app.use(securityHeaders);
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Request logging
app.use(requestLogger);

// Input sanitization
app.use(sanitizeInput);

// Rate limiting
app.use('/api/', apiLimiter);
app.use('/api/auth/', authLimiter);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Production middleware
const { requestId, errorTracker, healthCheck, setupGracefulShutdown } = require('./middleware/production');
app.use(requestId);

// Health check
app.get('/health', healthCheck);

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/scheduler', schedulerRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/monetization', monetizationRoutes);
app.use('/api/instagram-auth', instagramAuthRoutes);
app.use('/api/compliance', complianceRoutes);
app.use('/api/instagram', instagramRoutes);
app.use('/api/posts', postsRoutes);

// Error handling
app.use(errorTracker);
app.use(errorHandler);

// Start server
async function startServer() {
  try {
    await connectDatabase();
    await connectRedis();
    
    // Start cron jobs
    startTokenRefreshCron();
    startComplianceCrons();
    
    const server = app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });

    // Setup graceful shutdown
    setupGracefulShutdown(server);
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;


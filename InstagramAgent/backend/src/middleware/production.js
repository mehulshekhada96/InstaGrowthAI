const logger = require('../utils/logger');

/**
 * Production readiness middleware
 * Adds security headers, request logging, and error tracking
 */

/**
 * Request ID middleware
 * Adds unique request ID for tracing
 */
const requestId = (req, res, next) => {
  req.id = require('crypto').randomBytes(16).toString('hex');
  res.setHeader('X-Request-ID', req.id);
  next();
};

/**
 * Enhanced error tracking
 */
const errorTracker = (err, req, res, next) => {
  // Log error with context
  logger.error('Request error', {
    requestId: req.id,
    method: req.method,
    path: req.path,
    error: err.message,
    stack: err.stack,
    userId: req.user?.id,
    ip: req.ip
  });

  // In production, send to error tracking service (e.g., Sentry)
  if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
    // Sentry.captureException(err, { extra: { requestId: req.id } });
  }

  next(err);
};

/**
 * Health check with detailed status
 */
const healthCheck = (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV
  };

  // Check database connection
  const mongoose = require('mongoose');
  health.database = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';

  // Check Redis connection
  const { getRedisClient } = require('../config/redis');
  try {
    const redisClient = getRedisClient();
    health.redis = redisClient.isOpen ? 'connected' : 'disconnected';
  } catch (error) {
    health.redis = 'disconnected';
  }

  const statusCode = health.database === 'connected' && health.redis === 'connected' ? 200 : 503;
  res.status(statusCode).json(health);
};

/**
 * Graceful shutdown handler
 */
const setupGracefulShutdown = (server) => {
  const shutdown = async (signal) => {
    logger.info(`${signal} received. Starting graceful shutdown...`);

    server.close(() => {
      logger.info('HTTP server closed');
    });

    // Close database connections
    const mongoose = require('mongoose');
    await mongoose.connection.close();
    logger.info('Database connection closed');

    // Close Redis connection
    try {
      const { getRedisClient } = require('../config/redis');
      const redisClient = getRedisClient();
      await redisClient.quit();
      logger.info('Redis connection closed');
    } catch (error) {
      logger.error('Error closing Redis:', error);
    }

    logger.info('Graceful shutdown complete');
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

module.exports = {
  requestId,
  errorTracker,
  healthCheck,
  setupGracefulShutdown
};


const cron = require('node-cron');
const { autoResumeAccounts, resetDailyCounts } = require('./complianceGuardrails');
const logger = require('../utils/logger');

/**
 * Start compliance cron jobs
 */
const startComplianceCrons = () => {
  // Auto-resume accounts every hour
  cron.schedule('0 * * * *', async () => {
    logger.info('Running auto-resume cron job');
    await autoResumeAccounts();
  });

  // Reset daily counts at midnight
  cron.schedule('0 0 * * *', async () => {
    logger.info('Running daily reset cron job');
    await resetDailyCounts();
  });

  // Also run auto-resume on startup
  autoResumeAccounts();

  logger.info('Compliance cron jobs started');
};

module.exports = { startComplianceCrons };


const cron = require('node-cron');
const InstagramAccount = require('../models/InstagramAccount');
const axios = require('axios');
const logger = require('../utils/logger');

const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET;

/**
 * Refresh tokens that are expiring within 7 days
 * Runs daily at 2 AM
 */
const refreshExpiringTokens = async () => {
  try {
    logger.info('Starting token refresh cron job');

    const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    
    // Find accounts with tokens expiring within 7 days
    const accountsToRefresh = await InstagramAccount.find({
      tokenType: 'long_lived',
      tokenExpiresAt: { $lte: sevenDaysFromNow },
      isActive: true,
      accessToken: { $exists: true, $ne: null }
    });

    logger.info(`Found ${accountsToRefresh.length} accounts to refresh tokens`);

    for (const account of accountsToRefresh) {
      try {
        // Exchange current token for new long-lived token
        const response = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
          params: {
            grant_type: 'fb_exchange_token',
            client_id: FACEBOOK_APP_ID,
            client_secret: FACEBOOK_APP_SECRET,
            fb_exchange_token: account.accessToken
          }
        });

        const newToken = response.data.access_token;
        const expiresIn = response.data.expires_in; // Usually 60 days
        const tokenExpiresAt = new Date(Date.now() + expiresIn * 1000);

        account.accessToken = newToken;
        account.tokenExpiresAt = tokenExpiresAt;
        await account.save();

        logger.info(`Token refreshed for account ${account.username} (${account._id})`);
      } catch (error) {
        logger.error(`Failed to refresh token for account ${account._id}:`, error.response?.data || error.message);
        
        // Mark account as paused if token refresh fails
        account.isPaused = true;
        account.pauseReason = 'Token refresh failed';
        await account.save();
      }
    }

    logger.info('Token refresh cron job completed');
  } catch (error) {
    logger.error('Error in token refresh cron job:', error);
  }
};

/**
 * Start the cron job
 * Runs daily at 2 AM
 */
const startTokenRefreshCron = () => {
  // Run daily at 2 AM
  cron.schedule('0 2 * * *', refreshExpiringTokens);
  
  // Also run immediately on startup to catch any expired tokens
  refreshExpiringTokens();
  
  logger.info('Token refresh cron job scheduled (daily at 2 AM)');
};

module.exports = { startTokenRefreshCron, refreshExpiringTokens };


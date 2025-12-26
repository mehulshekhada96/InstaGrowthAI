const cron = require('node-cron');
const InstagramAccount = require('../models/InstagramAccount');
const axios = require('axios');
const logger = require('../utils/logger');
const { encrypt } = require('../utils/encryption');

const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET;

/**
 * Refresh a single account's token
 */
async function refreshAccountToken(account) {
  try {
    if (!account.accessToken) {
      logger.warn(`No access token for account ${account._id}`);
      return { success: false, error: 'No access token' };
    }

    // Decrypt token for API call
    const { decrypt } = require('../utils/encryption');
    const currentToken = decrypt(account.accessToken);

    // Exchange current token for new long-lived token
    const response = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: FACEBOOK_APP_ID,
        client_secret: FACEBOOK_APP_SECRET,
        fb_exchange_token: currentToken
      }
    });

    const newToken = response.data.access_token;
    const expiresIn = response.data.expires_in; // Usually 60 days
    const tokenExpiresAt = new Date(Date.now() + expiresIn * 1000);

    // Encrypt and save new token
    account.accessToken = encrypt(newToken);
    account.tokenExpiresAt = tokenExpiresAt;
    account.tokenType = 'long_lived';
    await account.save();

    logger.info(`Token refreshed for account ${account.username} (${account._id}). Expires: ${tokenExpiresAt}`);
    
    return {
      success: true,
      tokenExpiresAt
    };
  } catch (error) {
    logger.error(`Failed to refresh token for account ${account._id}:`, error.response?.data || error.message);
    
    // Mark account as paused if token refresh fails
    account.isPaused = true;
    account.pauseReason = 'Token refresh failed';
    await account.save();
    
    return {
      success: false,
      error: error.response?.data?.error?.message || error.message
    };
  }
}

/**
 * Refresh tokens that are expiring within specified days
 */
async function refreshExpiringTokens(daysAhead = 7) {
  try {
    logger.info(`Starting token refresh for tokens expiring within ${daysAhead} days`);

    const targetDate = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
    
    // Find accounts with tokens expiring soon
    const accountsToRefresh = await InstagramAccount.find({
      tokenType: 'long_lived',
      tokenExpiresAt: { $lte: targetDate },
      isActive: true,
      accessToken: { $exists: true, $ne: null }
    });

    logger.info(`Found ${accountsToRefresh.length} accounts to refresh tokens`);

    const results = {
      success: 0,
      failed: 0,
      errors: []
    };

    for (const account of accountsToRefresh) {
      const result = await refreshAccountToken(account);
      if (result.success) {
        results.success++;
      } else {
        results.failed++;
        results.errors.push({
          accountId: account._id,
          username: account.username,
          error: result.error
        });
      }
    }

    logger.info(`Token refresh completed: ${results.success} successful, ${results.failed} failed`);
    return results;
  } catch (error) {
    logger.error('Error in token refresh:', error);
    throw error;
  }
}

/**
 * Check and refresh expired tokens
 */
async function refreshExpiredTokens() {
  try {
    const now = new Date();
    
    const expiredAccounts = await InstagramAccount.find({
      tokenType: 'long_lived',
      tokenExpiresAt: { $lt: now },
      isActive: true,
      accessToken: { $exists: true, $ne: null }
    });

    logger.info(`Found ${expiredAccounts.length} accounts with expired tokens`);

    for (const account of expiredAccounts) {
      await refreshAccountToken(account);
    }
  } catch (error) {
    logger.error('Error refreshing expired tokens:', error);
  }
}

/**
 * Validate token for an account
 */
async function validateAccountToken(accountId) {
  try {
    const account = await InstagramAccount.findById(accountId);
    if (!account || !account.accessToken) {
      return { valid: false, error: 'No token found' };
    }

    const { decrypt } = require('../utils/encryption');
    const token = decrypt(account.accessToken);

    const response = await axios.get('https://graph.facebook.com/v18.0/me', {
      params: {
        fields: 'id,name',
        access_token: token
      }
    });

    return {
      valid: true,
      account: response.data
    };
  } catch (error) {
    return {
      valid: false,
      error: error.response?.data?.error?.message || error.message
    };
  }
}

/**
 * Start token refresh cron job
 * Runs daily at 2 AM
 */
function startTokenRefreshCron() {
  // Refresh tokens expiring within 7 days
  cron.schedule('0 2 * * *', async () => {
    logger.info('Running scheduled token refresh');
    await refreshExpiringTokens(7);
  });

  // Also check for expired tokens every 6 hours
  cron.schedule('0 */6 * * *', async () => {
    logger.info('Checking for expired tokens');
    await refreshExpiredTokens();
  });

  // Run immediately on startup
  refreshExpiringTokens(7);
  refreshExpiredTokens();

  logger.info('Token refresh cron jobs started');
}

module.exports = {
  refreshAccountToken,
  refreshExpiringTokens,
  refreshExpiredTokens,
  validateAccountToken,
  startTokenRefreshCron
};


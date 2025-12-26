const InstagramAccount = require('../models/InstagramAccount');
const logger = require('../utils/logger');

/**
 * Check if account can perform action based on compliance rules
 */
async function checkCompliance(accountId) {
  const account = await InstagramAccount.findById(accountId);
  if (!account) {
    throw new Error('Account not found');
  }

  // Check if account is paused
  if (account.isPaused) {
    return {
      allowed: false,
      reason: account.pauseReason || 'Account is paused',
      canResume: shouldAutoResume(account)
    };
  }

  const now = new Date();
  
  // Reset hourly counter if needed
  const oneHourAgo = new Date(now - 60 * 60 * 1000);
  if (!account.lastHourReset || new Date(account.lastHourReset) < oneHourAgo) {
    account.actionsThisHour = 0;
    account.lastHourReset = now;
    await account.save();
  }

  // Check if dev mode is enabled (ONLY for local testing!)
  const isDevMode = process.env.DEV_MODE === 'true' || process.env.NODE_ENV === 'development';
  
  // Check hourly limit (Instagram best practice: max 1 post per hour)
  let actionsPerHour = account.complianceSettings?.actionsPerHour;
  if (isDevMode && !actionsPerHour) {
    actionsPerHour = parseInt(process.env.DEV_ACTIONS_PER_HOUR) || 10;
  } else {
    actionsPerHour = actionsPerHour || 1;
  }
  
  if (account.actionsThisHour >= actionsPerHour) {
    // Auto-pause account
    account.isPaused = true;
    account.pauseReason = isDevMode 
      ? 'Hourly action limit reached (DEV MODE - testing)' 
      : 'Hourly action limit reached (Instagram compliance)';
    account.rateLimitInfo = {
      ...account.rateLimitInfo,
      lastRateLimitHit: now,
      rateLimitResetAt: new Date(now.getTime() + 60 * 60 * 1000)
    };
    await account.save();
    
    return {
      allowed: false,
      reason: isDevMode 
        ? `Hourly action limit reached (DEV MODE: ${actionsPerHour} posts/hour)` 
        : 'Hourly action limit reached (Instagram compliance)',
      canResume: false,
      resumeAt: account.rateLimitInfo.rateLimitResetAt
    };
  }

  // Check daily limit (Instagram limit: 25 posts/day, we use 10 as safe default)
  let maxDailyActions = account.complianceSettings?.maxDailyActions;
  if (isDevMode && !maxDailyActions) {
    maxDailyActions = parseInt(process.env.DEV_MAX_DAILY_ACTIONS) || 50;
  } else {
    maxDailyActions = maxDailyActions || 10;
  }
  
  if (account.actionsToday >= maxDailyActions) {
    return {
      allowed: false,
      reason: isDevMode
        ? `Daily action limit reached (DEV MODE: ${maxDailyActions} posts/day)`
        : `Daily action limit reached (${maxDailyActions} posts/day). Instagram allows up to 25 posts/day.`,
      canResume: true,
      resumeAt: getNextDayReset()
    };
  }

  // Check minimum delay since last action (Instagram best practice: 1-2 hours between posts)
  if (account.lastActionAt) {
    const timeSinceLastAction = (now - new Date(account.lastActionAt)) / 1000;
    let minDelay = account.complianceSettings?.minDelaySeconds;
    
    if (isDevMode && !minDelay) {
      minDelay = parseInt(process.env.DEV_MIN_DELAY_SECONDS) || 30;
    } else {
      minDelay = minDelay || 3600; // Default 1 hour
    }
    
    if (timeSinceLastAction < minDelay) {
      const waitTime = Math.ceil(minDelay - timeSinceLastAction);
      return {
        allowed: false,
        reason: isDevMode
          ? `Minimum delay not met (DEV MODE: ${minDelay}s)`
          : 'Minimum delay not met (Instagram compliance)',
        waitTime,
        canResume: true,
        waitMinutes: Math.round(waitTime / 60)
      };
    }
  }

  return {
    allowed: true
  };
}

/**
 * Check if account should auto-resume
 */
function shouldAutoResume(account) {
  if (!account.isPaused) return false;
  
  // Auto-resume if rate limit reset time has passed
  if (account.rateLimitInfo?.rateLimitResetAt) {
    const resetTime = new Date(account.rateLimitInfo.rateLimitResetAt);
    if (new Date() >= resetTime) {
      return true;
    }
  }

  // Auto-resume if paused due to hourly limit and hour has passed
  if (account.pauseReason === 'Hourly action limit reached') {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    if (account.rateLimitInfo?.lastRateLimitHit) {
      const lastHit = new Date(account.rateLimitInfo.lastRateLimitHit);
      if (lastHit < oneHourAgo) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Auto-resume paused accounts that should be resumed
 */
async function autoResumeAccounts() {
  try {
    const accounts = await InstagramAccount.find({
      isPaused: true,
      isActive: true
    });

    let resumedCount = 0;

    for (const account of accounts) {
      if (shouldAutoResume(account)) {
        account.isPaused = false;
        account.pauseReason = null;
        account.actionsThisHour = 0;
        account.lastHourReset = new Date();
        await account.save();
        
        logger.info(`Auto-resumed account ${account.username} (${account._id})`);
        resumedCount++;
      }
    }

    if (resumedCount > 0) {
      logger.info(`Auto-resumed ${resumedCount} accounts`);
    }
  } catch (error) {
    logger.error('Error in auto-resume:', error);
  }
}

/**
 * Get next day reset time (midnight)
 */
function getNextDayReset() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return tomorrow;
}

/**
 * Reset daily action counts (should run at midnight)
 */
async function resetDailyCounts() {
  try {
    await InstagramAccount.updateMany(
      {},
      {
        $set: {
          actionsToday: 0,
          actionsThisHour: 0,
          lastHourReset: new Date()
        }
      }
    );
    
    logger.info('Daily action counts reset');
  } catch (error) {
    logger.error('Error resetting daily counts:', error);
  }
}

module.exports = {
  checkCompliance,
  shouldAutoResume,
  autoResumeAccounts,
  resetDailyCounts
};


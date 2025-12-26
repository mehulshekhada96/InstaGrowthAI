const Queue = require('bull');
const Content = require('../models/Content');
const InstagramAccount = require('../models/InstagramAccount');
const logger = require('../utils/logger');

// Create queue
const contentQueue = new Queue('content posting', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

// Process jobs with retry logic
contentQueue.process(async (job) => {
  const { contentId } = job.data;
  const maxRetries = 3;
  const retryDelay = 60000; // 1 minute
  
  try {
    const content = await Content.findById(contentId).populate('accountId');
    if (!content) {
      throw new Error('Content not found');
    }

    if (content.status === 'posted') {
      return { success: true, message: 'Already posted' };
    }

    const account = content.accountId;

    // Check if account is paused
    if (account.isPaused) {
      throw new Error(`Account is paused: ${account.pauseReason || 'Unknown reason'}`);
    }

    // Check compliance - ensure human-like delays
    const now = new Date();
    const lastAction = account.lastActionAt ? new Date(account.lastActionAt) : null;

    if (lastAction) {
      const timeSinceLastAction = (now - lastAction) / 1000; // seconds
      
      // Use dev mode settings if enabled (ONLY for testing!)
      const isDevMode = process.env.DEV_MODE === 'true' || process.env.NODE_ENV === 'development';
      let minDelay = account.complianceSettings?.minDelaySeconds;
      
      if (isDevMode && !minDelay) {
        // Use dev mode defaults for testing
        minDelay = parseInt(process.env.DEV_MIN_DELAY_SECONDS) || 30;
        logger.warn(`⚠️  DEV MODE: Using relaxed delay of ${minDelay} seconds (ONLY for testing!)`);
      } else {
        minDelay = minDelay || 3600; // Default 1 hour for production
      }
      
      // Add random variation (10-20% of delay) to appear more human-like (skip in dev mode)
      let adjustedDelay = minDelay;
      if (!isDevMode) {
        const randomVariation = minDelay * (0.1 + Math.random() * 0.1);
        adjustedDelay = minDelay + randomVariation;
      }

      if (timeSinceLastAction < adjustedDelay) {
        const waitTime = adjustedDelay - timeSinceLastAction;
        const waitMinutes = Math.round(waitTime / 60);
        if (isDevMode) {
          logger.info(`⚠️  DEV MODE: Compliance delay: waiting ${Math.round(waitTime)} seconds (testing mode)`);
        } else {
          logger.info(`Compliance delay: waiting ${waitMinutes} minutes (${Math.round(waitTime)} seconds) to comply with Instagram limits`);
        }
        await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
      }
    }

    // Reset hourly counter if needed
    const oneHourAgo = new Date(now - 60 * 60 * 1000);
    if (!account.lastHourReset || new Date(account.lastHourReset) < oneHourAgo) {
      account.actionsThisHour = 0;
      account.lastHourReset = now;
    }

    // Check hourly limit (Instagram best practice: max 1 post per hour)
    const isDevMode = process.env.DEV_MODE === 'true' || process.env.NODE_ENV === 'development';
    let actionsPerHour = account.complianceSettings?.actionsPerHour;
    
    if (isDevMode && !actionsPerHour) {
      // Use dev mode defaults for testing
      actionsPerHour = parseInt(process.env.DEV_ACTIONS_PER_HOUR) || 10;
      logger.warn(`⚠️  DEV MODE: Using relaxed hourly limit of ${actionsPerHour} posts/hour (ONLY for testing!)`);
    } else {
      actionsPerHour = actionsPerHour || 1; // Default 1 post/hour for production
    }
    
    if (account.actionsThisHour >= actionsPerHour) {
      // Auto-pause account if rate limit hit
      account.isPaused = true;
      account.pauseReason = isDevMode 
        ? 'Hourly action limit reached (DEV MODE - testing)' 
        : 'Hourly action limit reached (Instagram compliance)';
      account.rateLimitInfo = {
        lastRateLimitHit: now,
        rateLimitResetAt: new Date(now.getTime() + 60 * 60 * 1000) // Reset in 1 hour
      };
      await account.save();
      logger.warn(`Account ${account.username} paused: Hourly limit reached (${actionsPerHour} posts/hour)`);
      throw new Error(`Hourly action limit reached (${actionsPerHour} posts/hour). Account paused${isDevMode ? ' (DEV MODE)' : ' to comply with Instagram limits'}.`);
    }

    // Check daily limit (Instagram limit: 25 posts/day, we use 10 as safe default)
    let maxDailyActions = account.complianceSettings?.maxDailyActions;
    
    if (isDevMode && !maxDailyActions) {
      // Use dev mode defaults for testing
      maxDailyActions = parseInt(process.env.DEV_MAX_DAILY_ACTIONS) || 50;
      logger.warn(`⚠️  DEV MODE: Using relaxed daily limit of ${maxDailyActions} posts/day (ONLY for testing!)`);
    } else {
      maxDailyActions = maxDailyActions || 10; // Default 10 posts/day for production
    }
    
    if (account.actionsToday >= maxDailyActions) {
      logger.warn(`Account ${account.username} reached daily limit: ${account.actionsToday}/${maxDailyActions} posts`);
      throw new Error(`Daily action limit reached (${maxDailyActions} posts/day).${isDevMode ? ' (DEV MODE - testing)' : ' This complies with Instagram\'s 25 posts/day limit.'}`);
    }

    // Post to Instagram using Graph API
    logger.info(`Posting content ${contentId} to Instagram account ${account.username}`);
    
    const InstagramService = require('./instagram.service');
    const instagramService = new InstagramService(account);
    
    let result;
    if (content.type === 'post') {
      if (!content.imageUrl) {
        throw new Error('imageUrl is required for posts');
      }
      result = await instagramService.postPhoto(
        content.imageUrl,
        content.caption,
        content.hashtags || []
      );
    } else if (content.type === 'reel') {
      const videoUrl = content.videoUrl || content.imageUrl; // Fallback to imageUrl for backward compatibility
      if (!videoUrl) {
        throw new Error('videoUrl is required for reels');
      }
      // Use coverUrl if available, otherwise use videoUrl (Instagram will generate thumbnail)
      const coverUrl = content.coverUrl || videoUrl;
      result = await instagramService.postReel(
        videoUrl,
        content.caption,
        coverUrl,
        content.hashtags || []
      );
    } else {
      throw new Error(`Unsupported content type: ${content.type}`);
    }

    // Update content status
    content.status = 'posted';
    content.postedAt = new Date();
    if (result.postId) {
      content.analytics = content.analytics || {};
      content.analytics.instagramPostId = result.postId;
    }
    await content.save();

    // Update account stats
    account.lastActionAt = new Date();
    account.actionsToday += 1;
    account.actionsThisHour += 1;
    account.rateLimitInfo = account.rateLimitInfo || {};
    account.rateLimitInfo.consecutiveFailures = 0; // Reset on success
    await account.save();

    logger.info(`Content ${contentId} posted successfully. Post ID: ${result.postId}`);
    return { success: true, message: 'Content posted successfully', postId: result.postId };
  } catch (error) {
    logger.error(`Error processing content job ${contentId}:`, error.message);
    
    // Update failure count
    const account = await InstagramAccount.findById((await Content.findById(contentId))?.accountId);
    if (account) {
      account.rateLimitInfo = account.rateLimitInfo || {};
      account.rateLimitInfo.consecutiveFailures = (account.rateLimitInfo.consecutiveFailures || 0) + 1;
      
      // Auto-pause after 5 consecutive failures
      if (account.rateLimitInfo.consecutiveFailures >= 5) {
        account.isPaused = true;
        account.pauseReason = 'Too many consecutive failures';
        logger.warn(`Auto-pausing account ${account.username} due to consecutive failures`);
      }
      await account.save();
    }

    // Update content status
    const content = await Content.findById(contentId);
    if (content && content.status !== 'posted') {
      content.status = 'failed';
      await content.save();
    }

    // Retry logic
    if (job.attemptsMade < maxRetries) {
      throw error; // Bull will retry
    } else {
      logger.error(`Max retries reached for content ${contentId}`);
      throw error;
    }
  }
});

// Schedule content job with retry options
const scheduleContentJob = async (content) => {
  const scheduledFor = new Date(content.scheduledFor);
  const now = new Date();
  const delay = scheduledFor - now;

  if (delay < 0) {
    throw new Error('Scheduled time is in the past');
  }

  await contentQueue.add(
    { contentId: content._id.toString() },
    { 
      delay,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 60000 // Start with 1 minute delay
      },
      removeOnComplete: true,
      removeOnFail: false // Keep failed jobs for debugging
    }
  );

  logger.info(`Content ${content._id} scheduled for ${scheduledFor}`);
};

// Handle failed jobs
contentQueue.on('failed', (job, error) => {
  logger.error(`Job ${job.id} failed:`, error.message);
});

// Handle completed jobs
contentQueue.on('completed', (job, result) => {
  logger.info(`Job ${job.id} completed successfully`);
});

module.exports = { scheduleContentJob, contentQueue };


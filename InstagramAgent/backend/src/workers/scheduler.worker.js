const Queue = require('bull');
const Content = require('../models/Content');
const InstagramAccount = require('../models/InstagramAccount');
const InstagramService = require('../services/instagram.service');
const { checkCompliance } = require('../services/complianceGuardrails');
const logger = require('../utils/logger');

// Create queue
const contentQueue = new Queue('content posting', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 60000 // Start with 1 minute
    },
    removeOnComplete: true,
    removeOnFail: false // Keep failed jobs for debugging
  }
});

/**
 * Process content posting jobs
 */
contentQueue.process(async (job) => {
  const { contentId } = job.data;
  const startTime = Date.now();
  
  logger.info(`Processing content job: ${contentId} (Attempt ${job.attemptsMade + 1}/${job.opts.attempts})`);
  
  try {
    const content = await Content.findById(contentId).populate('accountId');
    if (!content) {
      throw new Error('Content not found');
    }

    if (content.status === 'posted') {
      logger.info(`Content ${contentId} already posted, skipping`);
      return { success: true, message: 'Already posted' };
    }

    const account = content.accountId;
    if (!account) {
      throw new Error('Account not found');
    }

    // Check compliance before posting
    const compliance = await checkCompliance(account._id);
    if (!compliance.allowed) {
      throw new Error(`Compliance check failed: ${compliance.reason}`);
    }

    // Wait for minimum delay if needed
    if (compliance.waitTime) {
      logger.info(`Waiting ${compliance.waitTime} seconds for compliance delay`);
      await new Promise(resolve => setTimeout(resolve, compliance.waitTime * 1000));
    }

    // Initialize Instagram service
    const instagramService = new InstagramService(account);

    // Post based on content type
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

    const duration = Date.now() - startTime;
    logger.info(`Content ${contentId} posted successfully in ${duration}ms. Post ID: ${result.postId}`);
    
    return {
      success: true,
      message: 'Content posted successfully',
      postId: result.postId,
      duration
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error(`Error processing content job ${contentId} (${duration}ms):`, error.message);
    
    // Update failure count
    try {
      const content = await Content.findById(contentId).populate('accountId');
      if (content && content.accountId) {
        const account = content.accountId;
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
      if (content && content.status !== 'posted') {
        content.status = 'failed';
        await content.save();
      }
    } catch (updateError) {
      logger.error('Error updating failure status:', updateError);
    }

    // Re-throw error for Bull to handle retry
    throw error;
  }
});

// Event handlers
contentQueue.on('completed', (job, result) => {
  logger.info(`Job ${job.id} completed successfully:`, result);
});

contentQueue.on('failed', (job, error) => {
  logger.error(`Job ${job.id} failed after ${job.attemptsMade} attempts:`, error.message);
});

contentQueue.on('stalled', (job) => {
  logger.warn(`Job ${job.id} stalled`);
});

contentQueue.on('error', (error) => {
  logger.error('Queue error:', error);
});

/**
 * Schedule content job
 */
const scheduleContentJob = async (content) => {
  const scheduledFor = new Date(content.scheduledFor);
  const now = new Date();
  const delay = scheduledFor - now;

  if (delay < 0) {
    throw new Error('Scheduled time is in the past');
  }

  const job = await contentQueue.add(
    { contentId: content._id.toString() },
    { delay }
  );

  logger.info(`Content ${content._id} scheduled for ${scheduledFor} (Job ID: ${job.id})`);
  return job;
};

/**
 * Post immediately (no delay)
 */
const postImmediately = async (contentId) => {
  const job = await contentQueue.add(
    { contentId },
    { delay: 0 }
  );
  
  logger.info(`Content ${contentId} queued for immediate posting (Job ID: ${job.id})`);
  return job;
};

/**
 * Get job status
 */
const getJobStatus = async (jobId) => {
  const job = await contentQueue.getJob(jobId);
  if (!job) {
    return null;
  }

  const state = await job.getState();
  const progress = job.progress();
  const attemptsMade = job.attemptsMade;

  return {
    id: job.id,
    state,
    progress,
    attemptsMade,
    data: job.data,
    failedReason: job.failedReason,
    processedOn: job.processedOn,
    finishedOn: job.finishedOn
  };
};

module.exports = {
  contentQueue,
  scheduleContentJob,
  postImmediately,
  getJobStatus
};


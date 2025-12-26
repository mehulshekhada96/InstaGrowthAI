const express = require('express');
const Content = require('../models/Content');
const InstagramAccount = require('../models/InstagramAccount');
const { authenticate } = require('../middleware/auth');
const { scheduleContentJob, postImmediately, getJobStatus } = require('../workers/scheduler.worker');
const logger = require('../utils/logger');
const router = express.Router();

router.use(authenticate);

/**
 * POST /posts
 * Create a new post (immediate or scheduled)
 */
router.post('/', async (req, res, next) => {
  try {
    const { accountId, type, caption, imageUrl, videoUrl, hashtags, scheduledFor, postImmediately: immediate } = req.body;

    // Validate account
    const account = await InstagramAccount.findOne({
      _id: accountId,
      userId: req.user._id
    });

    if (!account) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }

    if (!account.isActive || account.isPaused) {
      return res.status(400).json({
        success: false,
        error: `Account is ${account.isPaused ? 'paused' : 'inactive'}`
      });
    }

    // Validate content type
    if (type === 'post' && !imageUrl) {
      return res.status(400).json({ success: false, error: 'imageUrl required for posts' });
    }

    if ((type === 'reel' || type === 'video') && !videoUrl) {
      return res.status(400).json({ success: false, error: 'videoUrl required for reels/videos' });
    }

    // Create content
    const content = new Content({
      accountId,
      userId: req.user._id,
      type: type === 'video' ? 'reel' : type, // Normalize video to reel
      caption: caption || '',
      imageUrl: type === 'post' ? imageUrl : null,
      videoUrl: (type === 'reel' || type === 'video') ? videoUrl : null,
      hashtags: hashtags || [],
      scheduledFor: scheduledFor ? new Date(scheduledFor) : new Date(),
      status: immediate ? 'pending' : 'pending'
    });

    await content.save();

    // Schedule or post immediately
    let job;
    if (immediate) {
      job = await postImmediately(content._id.toString());
      content.status = 'scheduled';
      await content.save();
    } else {
      job = await scheduleContentJob(content);
      content.status = 'scheduled';
      await content.save();
    }

    res.status(201).json({
      success: true,
      content: {
        id: content._id,
        type: content.type,
        caption: content.caption,
        scheduledFor: content.scheduledFor,
        status: content.status
      },
      jobId: job.id
    });
  } catch (error) {
    logger.error('Error creating post:', error);
    next(error);
  }
});

/**
 * GET /posts
 * Get all posts with filtering
 */
router.get('/', async (req, res, next) => {
  try {
    const { accountId, status, type, limit = 50, offset = 0 } = req.query;

    const query = { userId: req.user._id };
    
    if (accountId) query.accountId = accountId;
    if (status) query.status = status;
    if (type) query.type = type;

    const posts = await Content.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .populate('accountId', 'username niche');

    const total = await Content.countDocuments(query);

    res.json({
      success: true,
      posts: posts.map(post => ({
        id: post._id,
        accountId: post.accountId._id,
        accountUsername: post.accountId.username,
        type: post.type,
        caption: post.caption,
        imageUrl: post.imageUrl,
        hashtags: post.hashtags,
        status: post.status,
        scheduledFor: post.scheduledFor,
        postedAt: post.postedAt,
        createdAt: post.createdAt,
        analytics: post.analytics
      })),
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + posts.length < total
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /posts/:id
 * Get specific post
 */
router.get('/:id', async (req, res, next) => {
  try {
    const post = await Content.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).populate('accountId', 'username niche');

    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    res.json({
      success: true,
      post: {
        id: post._id,
        accountId: post.accountId._id,
        accountUsername: post.accountId.username,
        type: post.type,
        caption: post.caption,
        imageUrl: post.imageUrl,
        hashtags: post.hashtags,
        status: post.status,
        scheduledFor: post.scheduledFor,
        postedAt: post.postedAt,
        createdAt: post.createdAt,
        analytics: post.analytics
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /posts/:id/status
 * Get job status for a post
 */
router.get('/:id/status', async (req, res, next) => {
  try {
    const post = await Content.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    // Try to find job in queue (this is approximate as jobs are removed on completion)
    // In production, you'd want to store job IDs with content
    res.json({
      success: true,
      status: post.status,
      scheduledFor: post.scheduledFor,
      postedAt: post.postedAt,
      analytics: post.analytics
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /posts/:id
 * Delete a post
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const post = await Content.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    // Note: Cannot cancel jobs that are already processing
    // Would need to store job IDs to cancel them

    res.json({
      success: true,
      message: 'Post deleted'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;


const express = require('express');
const InstagramAccount = require('../models/InstagramAccount');
const { authenticate } = require('../middleware/auth');
const InstagramService = require('../services/instagram.service');
const logger = require('../utils/logger');
const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all accounts for user
router.get('/', async (req, res, next) => {
  try {
    const accounts = await InstagramAccount.find({ userId: req.user._id });
    res.json({ success: true, accounts });
  } catch (error) {
    next(error);
  }
});

// Add new Instagram account
router.post('/', async (req, res, next) => {
  try {
    const { username, password, niche, complianceSettings } = req.body;

    // Check if account already exists
    const existingAccount = await InstagramAccount.findOne({
      userId: req.user._id,
      username
    });

    if (existingAccount) {
      return res.status(400).json({ success: false, error: 'Account already exists' });
    }

    const account = new InstagramAccount({
      userId: req.user._id,
      username,
      password, // In production, encrypt this
      niche,
      complianceSettings: complianceSettings || {
        minDelaySeconds: parseInt(process.env.MIN_DELAY_SECONDS) || 3600, // 1 hour default
        maxDelaySeconds: parseInt(process.env.MAX_DELAY_SECONDS) || 7200, // 2 hours default
        actionsPerHour: parseInt(process.env.ACTIONS_PER_HOUR) || 1, // 1 post/hour default
        maxDailyActions: parseInt(process.env.MAX_DAILY_ACTIONS) || 10 // 10 posts/day default
      }
    });

    await account.save();
    res.status(201).json({ success: true, account });
  } catch (error) {
    next(error);
  }
});

// Update account
router.put('/:id', async (req, res, next) => {
  try {
    const account = await InstagramAccount.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!account) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }

    Object.assign(account, req.body);
    await account.save();

    res.json({ success: true, account });
  } catch (error) {
    next(error);
  }
});

// Delete account
router.delete('/:id', async (req, res, next) => {
  try {
    const account = await InstagramAccount.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!account) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }

    res.json({ success: true, message: 'Account deleted' });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /accounts/:id/posts
 * Fetch Instagram posts from an account using Graph API
 */
router.get('/:id/posts', async (req, res, next) => {
  try {
    const { limit = 25 } = req.query;
    
    const account = await InstagramAccount.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!account) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }

    if (!account.igAccountId || !account.accessToken) {
      return res.status(400).json({ 
        success: false, 
        error: 'Account not connected via Instagram Graph API' 
      });
    }

    try {
      const instagramService = new InstagramService(account);
      const result = await instagramService.getMedia(parseInt(limit));

      res.json({
        success: true,
        posts: result.media.map(media => ({
          id: media.id,
          caption: media.caption || '',
          mediaType: media.media_type,
          mediaUrl: media.media_url,
          thumbnailUrl: media.thumbnail_url || media.media_url, // Use thumbnail for videos, fallback to media_url
          permalink: media.permalink,
          timestamp: media.timestamp,
          likeCount: media.like_count || 0,
          commentsCount: media.comments_count || 0,
          accountId: account._id,
          accountUsername: account.username
        })),
        account: {
          id: account._id,
          username: account.username
        }
      });
    } catch (error) {
      logger.error(`Error fetching Instagram posts for account ${account.username}:`, error.message);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch Instagram posts'
      });
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;


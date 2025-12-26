const express = require('express');
const InstagramAccount = require('../models/InstagramAccount');
const InstagramService = require('../services/instagram.service');
const { authenticate } = require('../middleware/auth');
const logger = require('../utils/logger');
const router = express.Router();

router.use(authenticate);

/**
 * POST /instagram/connect
 * Connect Instagram account via OAuth
 */
router.post('/connect', async (req, res, next) => {
  try {
    // This endpoint is handled by instagramAuth routes
    // Redirect to OAuth URL generation
    res.json({
      success: true,
      message: 'Use GET /api/instagram-auth/oauth-url to get OAuth URL'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /instagram/accounts
 * Get all connected Instagram accounts
 */
router.get('/accounts', async (req, res, next) => {
  try {
    const accounts = await InstagramAccount.find({ userId: req.user._id });
    
    res.json({
      success: true,
      accounts: accounts.map(acc => ({
        id: acc._id,
        username: acc.username,
        niche: acc.niche,
        isActive: acc.isActive,
        isPaused: acc.isPaused,
        igAccountId: acc.igAccountId,
        tokenExpiresAt: acc.tokenExpiresAt,
        actionsToday: acc.actionsToday,
        actionsThisHour: acc.actionsThisHour
      }))
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /instagram/accounts/:id
 * Get account details
 */
router.get('/accounts/:id', async (req, res, next) => {
  try {
    const account = await InstagramAccount.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!account) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }

    const instagramService = new InstagramService(account);
    const accountInfo = await instagramService.getAccountInfo();

    res.json({
      success: true,
      account: {
        id: account._id,
        username: account.username,
        niche: account.niche,
        isActive: account.isActive,
        isPaused: account.isPaused,
        ...accountInfo.account
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;


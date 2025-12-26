const express = require('express');
const InstagramAccount = require('../models/InstagramAccount');
const { checkCompliance, autoResumeAccounts } = require('../services/complianceGuardrails');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.use(authenticate);

/**
 * Check compliance for an account
 */
router.get('/check/:accountId', async (req, res, next) => {
  try {
    const account = await InstagramAccount.findOne({
      _id: req.params.accountId,
      userId: req.user._id
    });

    if (!account) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }

    const compliance = await checkCompliance(account._id);
    res.json({ success: true, compliance });
  } catch (error) {
    next(error);
  }
});

/**
 * Manually resume a paused account
 */
router.post('/resume/:accountId', async (req, res, next) => {
  try {
    const account = await InstagramAccount.findOne({
      _id: req.params.accountId,
      userId: req.user._id
    });

    if (!account) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }

    if (!account.isPaused) {
      return res.json({ success: true, message: 'Account is not paused' });
    }

    account.isPaused = false;
    account.pauseReason = null;
    account.actionsThisHour = 0;
    account.lastHourReset = new Date();
    await account.save();

    res.json({ success: true, message: 'Account resumed' });
  } catch (error) {
    next(error);
  }
});

/**
 * Pause an account
 */
router.post('/pause/:accountId', async (req, res, next) => {
  try {
    const account = await InstagramAccount.findOne({
      _id: req.params.accountId,
      userId: req.user._id
    });

    if (!account) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }

    account.isPaused = true;
    account.pauseReason = req.body.reason || 'Manually paused';
    await account.save();

    res.json({ success: true, message: 'Account paused' });
  } catch (error) {
    next(error);
  }
});

/**
 * Trigger auto-resume (admin function)
 */
router.post('/auto-resume', async (req, res, next) => {
  try {
    await autoResumeAccounts();
    res.json({ success: true, message: 'Auto-resume completed' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;


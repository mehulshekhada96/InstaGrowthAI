const express = require('express');
const Analytics = require('../models/Analytics');
const Content = require('../models/Content');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.use(authenticate);

// Get analytics for account
router.get('/account/:accountId', async (req, res, next) => {
  try {
    const { accountId } = req.params;
    const { startDate, endDate } = req.query;

    const query = {
      accountId,
      userId: req.user._id
    };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const analytics = await Analytics.find(query).sort({ date: -1 });

    // Calculate totals
    const totals = analytics.reduce((acc, curr) => {
      acc.reach += curr.metrics.reach || 0;
      acc.impressions += curr.metrics.impressions || 0;
      acc.engagement.likes += curr.engagement.likes || 0;
      acc.engagement.comments += curr.engagement.comments || 0;
      acc.engagement.shares += curr.engagement.shares || 0;
      acc.clicks += curr.metrics.websiteClicks || 0;
      return acc;
    }, {
      reach: 0,
      impressions: 0,
      engagement: { likes: 0, comments: 0, shares: 0 },
      clicks: 0
    });

    // Calculate CTR
    const ctr = totals.impressions > 0 
      ? (totals.clicks / totals.impressions) * 100 
      : 0;

    res.json({
      success: true,
      analytics,
      totals: {
        ...totals,
        ctr: ctr.toFixed(2)
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get content analytics
router.get('/content/:contentId', async (req, res, next) => {
  try {
    const content = await Content.findOne({
      _id: req.params.contentId,
      userId: req.user._id
    });

    if (!content) {
      return res.status(404).json({ success: false, error: 'Content not found' });
    }

    res.json({
      success: true,
      analytics: content.analytics
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;


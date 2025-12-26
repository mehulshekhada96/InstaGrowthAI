const express = require('express');
const { AffiliateLink, Client } = require('../models/Monetization');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.use(authenticate);

// Affiliate Links
router.get('/affiliates', async (req, res, next) => {
  try {
    const links = await AffiliateLink.find({ userId: req.user._id });
    res.json({ success: true, links });
  } catch (error) {
    next(error);
  }
});

router.post('/affiliates', async (req, res, next) => {
  try {
    const { accountId, url, platform, affiliateId } = req.body;

    const link = new AffiliateLink({
      userId: req.user._id,
      accountId,
      url,
      platform,
      affiliateId
    });

    await link.save();
    res.status(201).json({ success: true, link });
  } catch (error) {
    next(error);
  }
});

// Clients
router.get('/clients', async (req, res, next) => {
  try {
    const clients = await Client.find({ userId: req.user._id }).populate('accounts');
    res.json({ success: true, clients });
  } catch (error) {
    next(error);
  }
});

router.post('/clients', async (req, res, next) => {
  try {
    const { name, email, accounts, subscriptionPlan, monthlyFee } = req.body;

    const client = new Client({
      userId: req.user._id,
      name,
      email,
      accounts: accounts || [],
      subscriptionPlan: subscriptionPlan || 'basic',
      monthlyFee: monthlyFee || 0
    });

    await client.save();
    res.status(201).json({ success: true, client });
  } catch (error) {
    next(error);
  }
});

// Revenue summary
router.get('/revenue', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const query = { userId: req.user._id };
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const affiliateLinks = await AffiliateLink.find(query);
    const clients = await Client.find(query);

    const affiliateRevenue = affiliateLinks.reduce((sum, link) => sum + (link.revenue || 0), 0);
    const clientRevenue = clients.reduce((sum, client) => sum + (client.monthlyFee || 0), 0);
    const totalRevenue = affiliateRevenue + clientRevenue;

    res.json({
      success: true,
      revenue: {
        affiliate: affiliateRevenue,
        clients: clientRevenue,
        total: totalRevenue
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;


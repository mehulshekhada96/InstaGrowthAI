const express = require('express');
const Content = require('../models/Content');
const { authenticate } = require('../middleware/auth');
const { scheduleContentJob } = require('../services/scheduler');
const router = express.Router();

router.use(authenticate);

// Schedule content
router.post('/schedule', async (req, res, next) => {
  try {
    const { contentId } = req.body;

    const content = await Content.findOne({
      _id: contentId,
      userId: req.user._id
    });

    if (!content) {
      return res.status(404).json({ success: false, error: 'Content not found' });
    }

    if (content.status === 'posted') {
      return res.status(400).json({ success: false, error: 'Content already posted' });
    }

    // Schedule the job
    await scheduleContentJob(content);

    content.status = 'scheduled';
    await content.save();

    res.json({ success: true, message: 'Content scheduled', content });
  } catch (error) {
    next(error);
  }
});

// Get scheduled content
router.get('/scheduled', async (req, res, next) => {
  try {
    const scheduledContent = await Content.find({
      userId: req.user._id,
      status: 'scheduled'
    }).sort({ scheduledFor: 1 });

    res.json({ success: true, content: scheduledContent });
  } catch (error) {
    next(error);
  }
});

module.exports = router;


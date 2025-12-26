const express = require('express');
const Content = require('../models/Content');
const InstagramAccount = require('../models/InstagramAccount');
const { authenticate } = require('../middleware/auth');
const axios = require('axios');
const router = express.Router();

router.use(authenticate);

// Get all content
router.get('/', async (req, res, next) => {
  try {
    const { accountId, status } = req.query;
    const query = { userId: req.user._id };
    
    if (accountId) query.accountId = accountId;
    if (status) query.status = status;

    const content = await Content.find(query).sort({ scheduledFor: -1 });
    res.json({ success: true, content });
  } catch (error) {
    next(error);
  }
});

// Create content (with AI generation option)
router.post('/', async (req, res, next) => {
  try {
    const { accountId, type, caption, imageUrl, hashtags, scheduledFor, useAI } = req.body;

    const account = await InstagramAccount.findOne({
      _id: accountId,
      userId: req.user._id
    });

    if (!account) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }

    let finalCaption = caption;
    let finalImageUrl = imageUrl;
    let aiGenerated = false;

    // Generate AI content if requested
    if (useAI) {
      try {
        const aiResponse = await axios.post(`${process.env.AI_ENGINE_URL}/generate-content`, {
          niche: account.niche,
          type,
          accountId: account._id.toString()
        });

        if (aiResponse.data.success) {
          finalCaption = aiResponse.data.content.caption;
          finalImageUrl = aiResponse.data.content.imageUrl;
          aiGenerated = true;
        }
      } catch (aiError) {
        console.error('AI generation failed:', aiError);
        // Continue with manual content if AI fails
      }
    }

    const content = new Content({
      accountId,
      userId: req.user._id,
      type,
      caption: finalCaption,
      imageUrl: finalImageUrl,
      hashtags: hashtags || [],
      scheduledFor: scheduledFor || new Date(),
      aiGenerated
    });

    await content.save();
    res.status(201).json({ success: true, content });
  } catch (error) {
    next(error);
  }
});

// Update content
router.put('/:id', async (req, res, next) => {
  try {
    const content = await Content.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!content) {
      return res.status(404).json({ success: false, error: 'Content not found' });
    }

    Object.assign(content, req.body);
    await content.save();

    res.json({ success: true, content });
  } catch (error) {
    next(error);
  }
});

// Delete content
router.delete('/:id', async (req, res, next) => {
  try {
    const content = await Content.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!content) {
      return res.status(404).json({ success: false, error: 'Content not found' });
    }

    res.json({ success: true, message: 'Content deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;


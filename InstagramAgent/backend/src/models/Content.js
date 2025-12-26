const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
  accountId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InstagramAccount',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['post', 'story', 'reel'],
    required: true
  },
  caption: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String
  },
  videoUrl: {
    type: String // For reels/videos
  },
  coverUrl: {
    type: String // Cover image for reels (optional)
  },
  hashtags: [{
    type: String
  }],
  scheduledFor: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'scheduled', 'posted', 'failed'],
    default: 'pending'
  },
  postedAt: {
    type: Date
  },
  aiGenerated: {
    type: Boolean,
    default: false
  },
  analytics: {
    reach: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Content', contentSchema);


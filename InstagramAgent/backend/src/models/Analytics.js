const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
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
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  metrics: {
    reach: { type: Number, default: 0 },
    impressions: { type: Number, default: 0 },
    profileViews: { type: Number, default: 0 },
    websiteClicks: { type: Number, default: 0 },
    emailClicks: { type: Number, default: 0 },
    phoneCalls: { type: Number, default: 0 },
    getDirections: { type: Number, default: 0 }
  },
  engagement: {
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    saves: { type: Number, default: 0 }
  },
  ctr: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

analyticsSchema.index({ accountId: 1, date: -1 });
analyticsSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Analytics', analyticsSchema);


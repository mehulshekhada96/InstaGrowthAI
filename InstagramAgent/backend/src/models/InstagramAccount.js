const mongoose = require('mongoose');
const { encrypt } = require('../utils/encryption');

const instagramAccountSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  username: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: false // Optional for Graph API
  },
  // Instagram Graph API fields
  igAccountId: {
    type: String, // Instagram Business Account ID
    required: false
  },
  facebookPageId: {
    type: String, // Connected Facebook Page ID
    required: false
  },
  accessToken: {
    type: String, // Long-lived access token
    required: false
  },
  tokenExpiresAt: {
    type: Date, // Token expiration date
    required: false
  },
  tokenType: {
    type: String,
    enum: ['short_lived', 'long_lived'],
    default: 'short_lived'
  },
  sessionData: {
    type: mongoose.Schema.Types.Mixed
  },
  niche: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isPaused: {
    type: Boolean,
    default: false // Auto-pause for compliance
  },
  pauseReason: {
    type: String
  },
  lastActionAt: {
    type: Date
  },
  actionsToday: {
    type: Number,
    default: 0
  },
  actionsThisHour: {
    type: Number,
    default: 0
  },
  lastHourReset: {
    type: Date,
    default: Date.now
  },
  complianceSettings: {
    minDelaySeconds: { type: Number, default: 3600 }, // 1 hour minimum between posts (Instagram best practice)
    maxDelaySeconds: { type: Number, default: 7200 }, // 2 hours max delay
    actionsPerHour: { type: Number, default: 1 }, // Max 1 post per hour (conservative)
    maxDailyActions: { type: Number, default: 10 } // Max 10 posts per day (well below Instagram's 25 limit)
  },
  rateLimitInfo: {
    lastRateLimitHit: { type: Date },
    rateLimitResetAt: { type: Date },
    consecutiveFailures: { type: Number, default: 0 }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Encrypt access token before saving
instagramAccountSchema.pre('save', function(next) {
  if (this.isModified('accessToken') && this.accessToken && !this.accessToken.includes(':')) {
    // Only encrypt if not already encrypted (encrypted tokens contain ':')
    this.accessToken = encrypt(this.accessToken);
  }
  next();
});

module.exports = mongoose.model('InstagramAccount', instagramAccountSchema);


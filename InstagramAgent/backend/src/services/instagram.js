const logger = require('../utils/logger');
const InstagramGraphAPI = require('./instagramGraphAPI');

// Instagram API service using Graph API
class InstagramService {
  constructor(account) {
    this.account = account;
    this.api = account.accessToken ? new InstagramGraphAPI(account) : null;
  }

  async login() {
    if (!this.api) {
      throw new Error('Instagram account not connected via Graph API');
    }
    logger.info(`Using Instagram Graph API for account: ${this.account.username}`);
    return { success: true };
  }

  async postPhoto(imageUrl, caption, hashtags = []) {
    if (!this.api) {
      throw new Error('Instagram account not connected via Graph API');
    }
    
    logger.info(`Posting photo to Instagram: ${imageUrl}`);
    return await this.api.postPhoto(imageUrl, caption, hashtags);
  }

  async postStory(imageUrl) {
    // Stories require different endpoint
    logger.warn('Story posting not yet implemented via Graph API');
    return { success: false, error: 'Story posting not implemented' };
  }

  async postReel(videoUrl, caption, coverUrl, hashtags = []) {
    if (!this.api) {
      throw new Error('Instagram account not connected via Graph API');
    }
    
    logger.info(`Posting reel to Instagram: ${videoUrl}`);
    return await this.api.postReel(videoUrl, caption, coverUrl, hashtags);
  }

  async getAnalytics() {
    if (!this.api) {
      throw new Error('Instagram account not connected via Graph API');
    }
    
    logger.info(`Fetching analytics for account: ${this.account.username}`);
    const insights = await this.api.getInsights(['impressions', 'reach', 'profile_views']);
    
    // Transform insights to match expected format
    const insightsMap = {};
    insights.insights.forEach(insight => {
      insightsMap[insight.name] = insight.values[0]?.value || 0;
    });

    return {
      reach: insightsMap.reach || 0,
      impressions: insightsMap.impressions || 0,
      profileViews: insightsMap.profile_views || 0,
      engagement: { likes: 0, comments: 0, shares: 0 } // Would need separate API call
    };
  }
}

module.exports = InstagramService;


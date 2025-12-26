const axios = require('axios');
const logger = require('../utils/logger');
const { decrypt } = require('../utils/encryption');

class InstagramGraphAPI {
  constructor(account) {
    this.account = account;
    this.baseURL = 'https://graph.facebook.com/v18.0';
    // Decrypt token if it's encrypted (encrypted tokens contain ':')
    // Tokens stored in DB are encrypted, but might be decrypted in memory
    if (account.accessToken) {
      this.accessToken = account.accessToken.includes(':') 
        ? decrypt(account.accessToken) 
        : account.accessToken;
    } else {
      this.accessToken = null;
    }
  }

  /**
   * Step 1: Create media container for photo
   */
  async createMediaContainer(imageUrl, caption, hashtags = []) {
    try {
      const fullCaption = hashtags.length > 0 
        ? `${caption}\n\n${hashtags.join(' ')}`
        : caption;

      const response = await axios.post(
        `${this.baseURL}/${this.account.igAccountId}/media`,
        {
          image_url: imageUrl,
          caption: fullCaption,
          access_token: this.accessToken
        }
      );

      logger.info(`Media container created: ${response.data.id}`);
      return {
        success: true,
        creationId: response.data.id
      };
    } catch (error) {
      logger.error('Error creating media container:', error.response?.data || error.message);
      throw new Error(`Failed to create media container: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  /**
   * Step 2: Publish the media container
   */
  async publishMedia(creationId) {
    try {
      const response = await axios.post(
        `${this.baseURL}/${this.account.igAccountId}/media_publish`,
        {
          creation_id: creationId,
          access_token: this.accessToken
        }
      );

      logger.info(`Media published: ${response.data.id}`);
      return {
        success: true,
        mediaId: response.data.id
      };
    } catch (error) {
      logger.error('Error publishing media:', error.response?.data || error.message);
      throw new Error(`Failed to publish media: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  /**
   * Complete 2-step posting flow
   */
  async postPhoto(imageUrl, caption, hashtags = []) {
    try {
      // Step 1: Create media container
      const containerResult = await this.createMediaContainer(imageUrl, caption, hashtags);
      
      // Step 2: Publish media
      const publishResult = await this.publishMedia(containerResult.creationId);

      return {
        success: true,
        postId: publishResult.mediaId,
        creationId: containerResult.creationId
      };
    } catch (error) {
      logger.error('Error in postPhoto:', error);
      throw error;
    }
  }

  /**
   * Create reel media container
   */
  async createReelContainer(videoUrl, caption, coverUrl, hashtags = []) {
    try {
      const fullCaption = hashtags.length > 0 
        ? `${caption}\n\n${hashtags.join(' ')}`
        : caption;

      const response = await axios.post(
        `${this.baseURL}/${this.account.igAccountId}/media`,
        {
          media_type: 'REELS',
          video_url: videoUrl,
          caption: fullCaption,
          cover_url: coverUrl,
          access_token: this.accessToken
        }
      );

      return {
        success: true,
        creationId: response.data.id
      };
    } catch (error) {
      logger.error('Error creating reel container:', error.response?.data || error.message);
      throw new Error(`Failed to create reel container: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  /**
   * Post reel (2-step process)
   */
  async postReel(videoUrl, caption, coverUrl, hashtags = []) {
    try {
      const containerResult = await this.createReelContainer(videoUrl, caption, coverUrl, hashtags);
      const publishResult = await this.publishMedia(containerResult.creationId);

      return {
        success: true,
        postId: publishResult.mediaId,
        creationId: containerResult.creationId
      };
    } catch (error) {
      logger.error('Error in postReel:', error);
      throw error;
    }
  }

  /**
   * Get account insights/analytics
   */
  async getInsights(metrics = ['impressions', 'reach', 'profile_views']) {
    try {
      const metricsParam = metrics.join(',');
      const response = await axios.get(
        `${this.baseURL}/${this.account.igAccountId}/insights`,
        {
          params: {
            metric: metricsParam,
            period: 'day',
            access_token: this.accessToken
          }
        }
      );

      return {
        success: true,
        insights: response.data.data
      };
    } catch (error) {
      logger.error('Error fetching insights:', error.response?.data || error.message);
      throw new Error(`Failed to fetch insights: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  /**
   * Check if token is valid
   */
  async validateToken() {
    try {
      const response = await axios.get(
        `${this.baseURL}/me`,
        {
          params: {
            fields: 'id,name',
            access_token: this.accessToken
          }
        }
      );

      return {
        success: true,
        valid: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        valid: false,
        error: error.response?.data?.error?.message || error.message
      };
    }
  }

  /**
   * Exchange short-lived token for long-lived token
   */
  static async exchangeToken(shortLivedToken, appId, appSecret) {
    try {
      const response = await axios.get(
        `${this.baseURL}/oauth/access_token`,
        {
          params: {
            grant_type: 'fb_exchange_token',
            client_id: appId,
            client_secret: appSecret,
            fb_exchange_token: shortLivedToken
          }
        }
      );

      return {
        success: true,
        accessToken: response.data.access_token,
        expiresIn: response.data.expires_in // Usually 60 days
      };
    } catch (error) {
      logger.error('Error exchanging token:', error.response?.data || error.message);
      throw new Error(`Failed to exchange token: ${error.response?.data?.error?.message || error.message}`);
    }
  }
}

module.exports = InstagramGraphAPI;


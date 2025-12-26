const axios = require('axios');
const logger = require('../utils/logger');
const { decrypt } = require('../utils/encryption');

/**
 * Unified Instagram Service Layer
 * Handles all Instagram Graph API operations
 */
class InstagramService {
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
    this.igAccountId = account.igAccountId;
  }

  /**
   * Validate token before making requests
   */
  async _validateToken() {
    if (!this.accessToken) {
      throw new Error('No access token available');
    }

    try {
      const response = await axios.get(`${this.baseURL}/me`, {
        params: {
          fields: 'id,name',
          access_token: this.accessToken
        }
      });
      return true;
    } catch (error) {
      logger.error('Token validation failed:', error.response?.data || error.message);
      throw new Error('Invalid or expired access token');
    }
  }

  /**
   * Make authenticated request with retry logic
   */
  async _makeRequest(method, endpoint, data = null, retries = 3) {
    await this._validateToken();

    for (let i = 0; i < retries; i++) {
      try {
        const config = {
          method,
          url: `${this.baseURL}${endpoint}`,
          params: method === 'GET' ? { ...data, access_token: this.accessToken } : { access_token: this.accessToken },
          data: method !== 'GET' ? data : null
        };

        const response = await axios(config);
        return response.data;
      } catch (error) {
        const errorData = error.response?.data?.error || {};
        
        // Rate limit handling - Instagram API rate limits
        if (errorData.code === 4 || errorData.error_subcode === 2446079 || errorData.code === 17) {
          const retryAfter = error.response.headers['retry-after'] || 3600; // Default to 1 hour if not specified
          logger.warn(`Instagram API rate limit hit for account ${this.account.username}. Retrying after ${retryAfter} seconds`);
          
          // Pause account temporarily if rate limit is severe
          if (retryAfter > 1800) { // If retry is more than 30 minutes
            logger.warn(`Severe rate limit detected. Consider pausing account ${this.account.username}`);
          }
          
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
          continue;
        }
        
        // Instagram-specific error codes
        if (errorData.code === 80004) {
          // Too many API calls
          logger.error(`Too many API calls for account ${this.account.username}. Account should be paused.`);
          throw new Error('Instagram API: Too many requests. Please reduce posting frequency.');
        }

        // Don't retry on auth errors
        if (errorData.code === 190 || errorData.code === 102) {
          throw new Error(`Authentication error: ${errorData.message}`);
        }

        if (i === retries - 1) {
          throw error;
        }

        // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
      }
    }
  }

  /**
   * Create media container (Step 1 of 2-step posting)
   */
  async createMediaContainer(options) {
    const { imageUrl, videoUrl, caption, hashtags = [], mediaType = 'IMAGE', coverUrl } = options;
    
    const fullCaption = hashtags.length > 0 
      ? `${caption}\n\n${hashtags.join(' ')}`
      : caption;

    const containerData = {
      caption: fullCaption
    };

    if (mediaType === 'IMAGE') {
      containerData.image_url = imageUrl;
    } else if (mediaType === 'REELS' || mediaType === 'VIDEO') {
      containerData.media_type = mediaType;
      containerData.video_url = videoUrl;
      if (coverUrl && coverUrl !== videoUrl) {
        containerData.cover_url = coverUrl;
      }
    }

    try {
      logger.info(`Creating ${mediaType} container for account ${this.account.username}`, {
        hasVideoUrl: !!videoUrl,
        hasImageUrl: !!imageUrl,
        hasCoverUrl: !!coverUrl
      });
      
      const response = await this._makeRequest('POST', `/${this.igAccountId}/media`, containerData);
      
      logger.info(`Media container created: ${response.id} for account ${this.account.username}`);
      
      return {
        success: true,
        creationId: response.id
      };
    } catch (error) {
      logger.error(`Error creating media container for ${this.account.username}:`, {
        message: error.message,
        error: error.response?.data || error.stack,
        mediaType,
        hasVideoUrl: !!videoUrl,
        videoUrlPreview: videoUrl?.substring(0, 50)
      });
      throw error;
    }
  }

  /**
   * Check media container status
   */
  async checkMediaStatus(creationId) {
    try {
      const response = await this._makeRequest('GET', `/${creationId}`, {
        fields: 'status_code'
      });
      
      return {
        status: response.status_code,
        ready: response.status_code === 'FINISHED',
        error: response.status_code === 'ERROR'
      };
    } catch (error) {
      logger.error(`Error checking media status for ${creationId}:`, error.message);
      return { status: 'UNKNOWN', ready: false, error: false };
    }
  }

  /**
   * Wait for media container to be ready (for videos/reels)
   */
  async waitForMediaReady(creationId, maxWaitTime = 300000, pollInterval = 3000) {
    const startTime = Date.now();
    let attempts = 0;
    const maxAttempts = Math.floor(maxWaitTime / pollInterval);

    logger.info(`Waiting for media container ${creationId} to be ready...`);

    while (Date.now() - startTime < maxWaitTime) {
      attempts++;
      const status = await this.checkMediaStatus(creationId);

      if (status.ready) {
        logger.info(`Media container ${creationId} is ready after ${attempts} attempts (${Date.now() - startTime}ms)`);
        return true;
      }

      if (status.error) {
        throw new Error(`Media container ${creationId} failed to process`);
      }

      if (attempts >= maxAttempts) {
        throw new Error(`Media container ${creationId} not ready after ${maxWaitTime}ms`);
      }

      // Wait before next check
      await new Promise(resolve => setTimeout(resolve, pollInterval));
      
      if (attempts % 10 === 0) {
        logger.info(`Still waiting for media container ${creationId}... (attempt ${attempts}/${maxAttempts})`);
      }
    }

    throw new Error(`Media container ${creationId} not ready after ${maxWaitTime}ms`);
  }

  /**
   * Publish media container (Step 2 of 2-step posting)
   */
  async publishMedia(creationId, waitForReady = false) {
    // For videos/reels, wait for media to be ready before publishing
    if (waitForReady) {
      await this.waitForMediaReady(creationId);
    }

    try {
      const response = await this._makeRequest('POST', `/${this.igAccountId}/media_publish`, {
        creation_id: creationId
      });

      logger.info(`Media published: ${response.id} for account ${this.account.username}`);
      
      return {
        success: true,
        mediaId: response.id
      };
    } catch (error) {
      // If error is "media not ready", wait and retry
      if (error.response?.data?.error?.code === 9007 || 
          error.response?.data?.error?.error_subcode === 2207027) {
        logger.info(`Media not ready, waiting and retrying...`);
        await this.waitForMediaReady(creationId);
        
        // Retry publishing
        const response = await this._makeRequest('POST', `/${this.igAccountId}/media_publish`, {
          creation_id: creationId
        });

        logger.info(`Media published: ${response.id} for account ${this.account.username}`);
        
        return {
          success: true,
          mediaId: response.id
        };
      }
      
      throw error;
    }
  }

  /**
   * Post photo (complete 2-step flow)
   */
  async postPhoto(imageUrl, caption, hashtags = []) {
    try {
      // Step 1: Create media container
      const containerResult = await this.createMediaContainer({
        imageUrl,
        caption,
        hashtags,
        mediaType: 'IMAGE'
      });
      
      // Step 2: Publish media
      const publishResult = await this.publishMedia(containerResult.creationId);

      return {
        success: true,
        postId: publishResult.mediaId,
        creationId: containerResult.creationId
      };
    } catch (error) {
      logger.error(`Error posting photo for ${this.account.username}:`, error.message);
      throw error;
    }
  }

  /**
   * Post reel (complete 2-step flow)
   */
  async postReel(videoUrl, caption, coverUrl, hashtags = []) {
    try {
      logger.info(`Posting reel to Instagram: ${videoUrl} for account ${this.account.username}`);
      
      // Step 1: Create reel container
      const containerResult = await this.createMediaContainer({
        videoUrl,
        caption,
        hashtags,
        coverUrl,
        mediaType: 'REELS'
      });
      
      // Step 2: Wait for media to be ready, then publish reel
      // Reels need time to process, so we wait for the container to be ready
      const publishResult = await this.publishMedia(containerResult.creationId, true);

      return {
        success: true,
        postId: publishResult.mediaId,
        creationId: containerResult.creationId
      };
    } catch (error) {
      logger.error(`Error posting reel for ${this.account.username}:`, {
        message: error.message,
        error: error.response?.data || error.stack,
        videoUrl: videoUrl?.substring(0, 50) + '...'
      });
      throw error;
    }
  }

  /**
   * Get account insights/analytics
   */
  async getInsights(metrics = ['impressions', 'reach', 'profile_views'], period = 'day') {
    try {
      const metricsParam = metrics.join(',');
      const response = await this._makeRequest('GET', `/${this.igAccountId}/insights`, {
        metric: metricsParam,
        period
      });

      return {
        success: true,
        insights: response.data || []
      };
    } catch (error) {
      logger.error(`Error fetching insights for ${this.account.username}:`, error.message);
      throw error;
    }
  }

  /**
   * Get account information
   */
  async getAccountInfo() {
    try {
      const response = await this._makeRequest('GET', `/${this.igAccountId}`, {
        fields: 'id,username,account_type,profile_picture_url'
      });

      return {
        success: true,
        account: response
      };
    } catch (error) {
      logger.error(`Error fetching account info for ${this.account.username}:`, error.message);
      throw error;
    }
  }

  /**
   * Get media objects
   */
  async getMedia(limit = 25) {
    try {
      // Include thumbnail_url for videos/reels
      const response = await this._makeRequest('GET', `/${this.igAccountId}/media`, {
        fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count',
        limit
      });

      return {
        success: true,
        media: response.data || []
      };
    } catch (error) {
      logger.error(`Error fetching media for ${this.account.username}:`, error.message);
      throw error;
    }
  }

  /**
   * Get specific media object
   */
  async getMediaById(mediaId) {
    try {
      const response = await this._makeRequest('GET', `/${mediaId}`, {
        fields: 'id,caption,media_type,media_url,permalink,timestamp,like_count,comments_count,insights'
      });

      return {
        success: true,
        media: response
      };
    } catch (error) {
      logger.error(`Error fetching media ${mediaId}:`, error.message);
      throw error;
    }
  }

  /**
   * Validate token
   */
  async validateToken() {
    try {
      await this._validateToken();
      return {
        success: true,
        valid: true
      };
    } catch (error) {
      return {
        success: false,
        valid: false,
        error: error.message
      };
    }
  }
}

module.exports = InstagramService;


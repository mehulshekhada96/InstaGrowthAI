const express = require('express');
const axios = require('axios');
const InstagramAccount = require('../models/InstagramAccount');
const InstagramGraphAPI = require('../services/instagramGraphAPI');
const { authenticate } = require('../middleware/auth');
const logger = require('../utils/logger');
const router = express.Router();

const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET;
const REDIRECT_URI = process.env.FACEBOOK_REDIRECT_URI || 'http://localhost:3001/api/instagram-auth/callback';

/**
 * Step 2: Handle OAuth callback and exchange code for token
 * This route is PUBLIC - called by Facebook OAuth server, not our frontend
 */
router.get('/callback', async (req, res, next) => {
  try {
    const { code, state } = req.query;
    const userId = state;

    if (!code) {
      return res.status(400).json({ success: false, error: 'No authorization code provided' });
    }

    if (!userId) {
      return res.status(400).json({ success: false, error: 'No user ID in state parameter' });
    }

    // Exchange code for short-lived access token
    const tokenResponse = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
      params: {
        client_id: FACEBOOK_APP_ID,
        client_secret: FACEBOOK_APP_SECRET,
        redirect_uri: REDIRECT_URI,
        code
      }
    });

    const shortLivedToken = tokenResponse.data.access_token;

    // Exchange short-lived token for long-lived token (60 days)
    const longLivedResponse = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: FACEBOOK_APP_ID,
        client_secret: FACEBOOK_APP_SECRET,
        fb_exchange_token: shortLivedToken
      }
    });

    const longLivedToken = longLivedResponse.data.access_token;
    const expiresIn = longLivedResponse.data.expires_in || 5184000; // seconds, default to 60 days if not provided
    logger.info(`🔍 Token expires in: ${expiresIn} seconds (${Math.floor(expiresIn / 86400)} days)`);

    // Extract page IDs from granular scopes (declare outside try-catch for use later)
    let pageIdsFromGranularScopes = [];
    let granularScopes = [];

    // Debug: Check token permissions
    try {
      const debugToken = await axios.get('https://graph.facebook.com/v18.0/debug_token', {
        params: {
          input_token: longLivedToken,
          access_token: `${FACEBOOK_APP_ID}|${FACEBOOK_APP_SECRET}`
        }
      });
      const debugData = debugToken.data.data || {};
      const scopes = debugData.scopes || [];
      granularScopes = debugData.granular_scopes || [];
      logger.info(`🔍 Token Debug - User ID: ${debugData.user_id}, App ID: ${debugData.app_id}`);
      logger.info(`🔍 Token Scopes: [${scopes.join(', ')}]`);
      logger.info(`🔍 Token Type: ${debugData.type}, Expires: ${debugData.expires_at}`);
      if (!scopes.includes('pages_show_list')) {
        logger.error('❌ CRITICAL: Token missing pages_show_list scope! User needs to reconnect and grant this permission.');
      } else {
        logger.info('✅ Token has pages_show_list scope');
      }
      
      // Extract page IDs from granular scopes
      if (granularScopes && granularScopes.length > 0) {
        logger.info(`🔍 Granular Scopes: ${JSON.stringify(granularScopes)}`);
        // Find page IDs from granular scopes
        granularScopes.forEach(scope => {
          if (scope.scope === 'pages_show_list' || scope.scope === 'pages_read_engagement') {
            if (scope.target_ids && scope.target_ids.length > 0) {
              pageIdsFromGranularScopes.push(...scope.target_ids);
            }
          }
        });
        // Remove duplicates
        pageIdsFromGranularScopes = [...new Set(pageIdsFromGranularScopes)];
        logger.info(`📋 Found ${pageIdsFromGranularScopes.length} page ID(s) from granular scopes: ${pageIdsFromGranularScopes.join(', ')}`);
      }
    } catch (debugError) {
      logger.warn('Could not debug token:', debugError.message);
    }

    // Get user's pages
    let pagesResponse;
    try {
      // First, verify token works by getting user info
      logger.info('Verifying token and getting user info...');
      const userInfo = await axios.get('https://graph.facebook.com/v18.0/me', {
        params: {
          access_token: longLivedToken,
          fields: 'id,name'
        }
      });
      logger.info(`Token verified for user: ${userInfo.data.name} (${userInfo.data.id})`);

      // Try to get pages with user token
      logger.info('Fetching Facebook pages...');
      
      // Method 1: Try /me/accounts endpoint
      try {
        pagesResponse = await axios.get('https://graph.facebook.com/v18.0/me/accounts', {
          params: {
            access_token: longLivedToken,
            fields: 'id,name,access_token,instagram_business_account',
            limit: 25
          }
        });
        logger.info('✅ Method 1 (/me/accounts) succeeded');
        logger.info(`📋 Response data: ${JSON.stringify(pagesResponse.data)}`);
        
        // If empty, log the full response for debugging
        if (!pagesResponse.data.data || pagesResponse.data.data.length === 0) {
          logger.warn('⚠️ /me/accounts returned empty array. Full response:', JSON.stringify(pagesResponse.data, null, 2));
          logger.warn('⚠️ This usually means:');
          logger.warn('   1. User didn\'t select pages during OAuth flow');
          logger.warn('   2. User needs to grant page access explicitly');
          logger.warn('   3. There\'s a delay in Facebook syncing permissions');
        }
      } catch (method1Error) {
        logger.warn(`⚠️ Method 1 failed: ${method1Error.response?.data?.error?.message || method1Error.message}`);
        
        // Method 2: Try /{user-id}/accounts endpoint
        try {
          logger.info('Trying Method 2: /{user-id}/accounts');
          const userId = userInfo.data.id;
          pagesResponse = await axios.get(`https://graph.facebook.com/v18.0/${userId}/accounts`, {
            params: {
              access_token: longLivedToken,
              fields: 'id,name,access_token,instagram_business_account',
              limit: 25
            }
          });
          logger.info('✅ Method 2 (/{user-id}/accounts) succeeded');
        } catch (method2Error) {
          logger.warn(`⚠️ Method 2 failed: ${method2Error.response?.data?.error?.message || method2Error.message}`);
          throw method1Error; // Throw original error
        }
      }
      
      // If still empty, try getting pages via user's pages connection
      if (!pagesResponse.data.data || pagesResponse.data.data.length === 0) {
        logger.info('⚠️ Pages array is empty, trying alternative methods...');
        
        // Method 3: Use page IDs from granular scopes (CRITICAL for granular permissions)
        if (pageIdsFromGranularScopes.length > 0) {
          logger.info(`🔧 Method 3: Querying pages directly using granular scope IDs...`);
          try {
            const pagesFromGranular = [];
            for (const pageId of pageIdsFromGranularScopes) {
              try {
                // Get page info and check for Instagram account
                logger.info(`🔍 Checking access to page ${pageId}...`);
                const pageInfo = await axios.get(`https://graph.facebook.com/v18.0/${pageId}`, {
                  params: {
                    access_token: longLivedToken,
                    fields: 'id,name,access_token,instagram_business_account'
                  }
                });
                
                logger.info(`📋 Page found: ${pageInfo.data.name} (${pageInfo.data.id})`);
                
                // Get page access token
                let pageAccessToken = null;
                try {
                  const pageTokenResponse = await axios.get(`https://graph.facebook.com/v18.0/${pageId}`, {
                    params: {
                      access_token: longLivedToken,
                      fields: 'access_token'
                    }
                  });
                  pageAccessToken = pageTokenResponse.data.access_token;
                } catch (tokenError) {
                  logger.warn(`Could not get access token for page ${pageId}: ${tokenError.message}`);
                }
                
                pagesFromGranular.push({
                  id: pageInfo.data.id,
                  name: pageInfo.data.name,
                  access_token: pageAccessToken || longLivedToken,
                  instagram_business_account: pageInfo.data.instagram_business_account
                });
                
                logger.info(`✅ Found page: ${pageInfo.data.name} (${pageInfo.data.id})`);
              } catch (pageError) {
                logger.warn(`Failed to get page ${pageId}: ${pageError.response?.data?.error?.message || pageError.message}`);
              }
            }
            
            if (pagesFromGranular.length > 0) {
              logger.info(`✅ Method 3 found ${pagesFromGranular.length} page(s) via granular scopes`);
              pagesResponse = { data: { data: pagesFromGranular } };
            }
          } catch (granularError) {
            logger.warn(`⚠️ Method 3 (granular scopes) failed: ${granularError.message}`);
          }
        }
        
        // Method 4: Try /me with accounts field
        if (!pagesResponse.data.data || pagesResponse.data.data.length === 0) {
          try {
            const userWithPages = await axios.get('https://graph.facebook.com/v18.0/me', {
              params: {
                access_token: longLivedToken,
                fields: 'accounts{id,name,access_token,instagram_business_account}'
              }
            });
            
            if (userWithPages.data.accounts && userWithPages.data.accounts.data) {
              logger.info(`✅ Method 4 found ${userWithPages.data.accounts.data.length} pages`);
              pagesResponse = { data: { data: userWithPages.data.accounts.data } };
            }
          } catch (altError) {
            logger.warn(`⚠️ Method 4 failed: ${altError.message}`);
          }
        }
      }
      
      logger.info(`📊 Pages API Response Status: ${pagesResponse.status}`);
      const pagesData = pagesResponse.data.data || [];
      const pagesCount = pagesData.length;
      logger.info(`📊 Pages Count: ${pagesCount}`);
      
      if (pagesCount === 0) {
        logger.error(`❌ API returned empty pages array!`);
        logger.error(`📋 Full Response: ${JSON.stringify(pagesResponse.data, null, 2)}`);
      } else {
        logger.info(`✅ Found ${pagesCount} page(s)`);
      }
      
      // Log each page if found
      if (pagesData.length > 0) {
        pagesData.forEach((page, index) => {
          logger.info(`📄 Page ${index + 1}: ID=${page.id}, Name="${page.name}", HasIG=${!!page.instagram_business_account}`);
        });
      } else {
        logger.warn('⚠️ API returned empty pages array. Full response:', JSON.stringify(pagesResponse.data, null, 2));
      }
      
      // Also try to get pages count via alternative method
      try {
        const pagesCountResponse = await axios.get('https://graph.facebook.com/v18.0/me', {
          params: {
            access_token: longLivedToken,
            fields: 'accounts.count'
          }
        });
        logger.info(`📊 Alternative check: User has ${pagesCountResponse.data.accounts?.count || 0} pages according to count`);
      } catch (countError) {
        logger.warn(`⚠️ Could not get pages count: ${countError.message}`);
      }
      
    } catch (error) {
      logger.error('Error fetching Facebook pages:', {
        error: error.response?.data || error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        url: error.config?.url
      });
      
      // Try alternative endpoint with different fields
      try {
        logger.info('Trying alternative: /me?fields=accounts');
        const altResponse = await axios.get('https://graph.facebook.com/v18.0/me', {
          params: {
            access_token: longLivedToken,
            fields: 'accounts{id,name,access_token,instagram_business_account}'
          }
        });
        pagesResponse = { data: { data: altResponse.data.accounts?.data || [] } };
        logger.info(`Alternative endpoint found ${pagesResponse.data.data.length} pages`);
      } catch (altError) {
        logger.error('Alternative endpoint also failed:', {
          error: altError.response?.data || altError.message,
          status: altError.response?.status
        });
        
        // Check if it's a permission issue
        if (altError.response?.data?.error?.code === 200) {
          logger.error('Permission denied - user may not have granted pages_show_list permission');
        }
        
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const errorMsg = altError.response?.data?.error?.message || error.response?.data?.error?.message || 'Failed to fetch Facebook pages. Make sure you have a Facebook Page and granted all permissions.';
        return res.redirect(`${frontendUrl}/dashboard/accounts?error=${encodeURIComponent(errorMsg)}`);
      }
    }

    // Check if pages exist
    const pages = pagesResponse.data.data || [];
    logger.info(`Found ${pages.length} Facebook pages for user ${userId}`);
    
    if (pages.length > 0) {
      logger.info(`Page details:`, pages.map(p => ({ 
        id: p.id, 
        name: p.name, 
        hasIG: !!p.instagram_business_account,
        igAccountId: p.instagram_business_account?.id 
      })));
    } else {
      logger.error(`❌❌❌ NO PAGES FOUND ❌❌❌`);
      logger.error(`📋 API Response: ${JSON.stringify(pagesResponse.data, null, 2)}`);
      logger.error(`🔍 Possible causes:`);
      logger.error(`   1. User has no Facebook Pages`);
      logger.error(`   2. User didn't grant 'pages_show_list' permission`);
      logger.error(`   3. User is not admin of any pages`);
      logger.error(`   4. Token doesn't have required scopes`);
      
      // Try to get user info to verify token works
      try {
        const userCheck = await axios.get('https://graph.facebook.com/v18.0/me', {
          params: {
            access_token: longLivedToken,
            fields: 'id,name'
          }
        });
        logger.info(`✅ Token validation: User "${userCheck.data.name}" (${userCheck.data.id})`);
      } catch (userError) {
        logger.error(`❌ Token validation failed: ${JSON.stringify(userError.response?.data || userError.message)}`);
      }
    }

    if (pages.length === 0) {
      logger.warn(`No pages found for user ${userId}. Token scopes may be insufficient or user has no pages.`);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const errorMsg = 'No Facebook pages found. Please: 1) Create a Facebook Page at facebook.com/pages/create, 2) Make sure you are an admin of the page, 3) Try connecting again.';
      return res.redirect(`${frontendUrl}/dashboard/accounts?error=${encodeURIComponent(errorMsg)}`);
    }

    // Try to find a page with Instagram Business Account connected
    let page = null;
    let igAccountId = null;

    for (const p of pages) {
      // Check if this page already has Instagram Business Account info
      if (p.instagram_business_account) {
        page = p;
        igAccountId = p.instagram_business_account.id;
        break;
      }

      // Otherwise, fetch it using page access token if available
      try {
        const pageToken = p.access_token || longLivedToken;
        const igAccountResponse = await axios.get(`https://graph.facebook.com/v18.0/${p.id}`, {
          params: {
            fields: 'id,name,instagram_business_account',
            access_token: pageToken
          }
        });

        if (igAccountResponse.data.instagram_business_account?.id) {
          page = p;
          igAccountId = igAccountResponse.data.instagram_business_account.id;
          logger.info(`Found Instagram account ${igAccountId} for page ${p.id}`);
          break;
        }
      } catch (err) {
        logger.warn(`Failed to get Instagram account for page ${p.id}:`, {
          error: err.response?.data || err.message,
          pageId: p.id,
          pageName: p.name
        });
        continue;
      }
    }

    // If no page has Instagram connected, use first page and try to connect
    if (!page) {
      page = pages[0];
      logger.info(`Using first page: ${page.id} (${page.name})`);
      
      // Try to get Instagram Business Account using page access token
      try {
        const pageToken = page.access_token || longLivedToken;
        const igAccountResponse = await axios.get(`https://graph.facebook.com/v18.0/${page.id}`, {
          params: {
            fields: 'id,name,instagram_business_account',
            access_token: pageToken
          }
        });

        igAccountId = igAccountResponse.data.instagram_business_account?.id;
        if (igAccountId) {
          logger.info(`Found Instagram account ${igAccountId} for page ${page.id} using page token`);
        }
      } catch (err) {
        logger.error('Error fetching Instagram Business Account:', {
          error: err.response?.data || err.message,
          pageId: page.id,
          pageName: page.name
        });
      }
    }

    if (!igAccountId) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      logger.error(`No Instagram Business Account found for page ${page?.id || 'unknown'}. Pages checked: ${pages.length}`);
      
      // Provide more detailed error message
      const errorMsg = `No Instagram Business Account connected to your Facebook Page "${page?.name || 'Unknown'}". ` +
        `Please: 1) Convert Instagram to Business/Creator account, 2) Connect it to your Facebook Page in Instagram Settings → Account → Page`;
      return res.redirect(`${frontendUrl}/dashboard/accounts?error=${encodeURIComponent(errorMsg)}`);
    }

    // Get Instagram account username
    const igInfoResponse = await axios.get(`https://graph.facebook.com/v18.0/${igAccountId}`, {
      params: {
        fields: 'username',
        access_token: longLivedToken
      }
    });

    const username = igInfoResponse.data.username;
    // Ensure expiresIn is valid, default to 60 days (5184000 seconds) if not provided
    const validExpiresIn = expiresIn && expiresIn > 0 ? expiresIn : 5184000;
    const tokenExpiresAt = new Date(Date.now() + validExpiresIn * 1000);
    logger.info(`📅 Token expires at: ${tokenExpiresAt.toISOString()} (${Math.floor(validExpiresIn / 86400)} days from now)`);

    // Save or update account
    let account = await InstagramAccount.findOne({
      userId,
      igAccountId
    });

    if (account) {
      account.accessToken = longLivedToken;
      account.tokenExpiresAt = tokenExpiresAt;
      account.tokenType = 'long_lived';
      account.facebookPageId = page.id;
      account.username = username;
    } else {
      account = new InstagramAccount({
        userId,
        username,
        igAccountId,
        facebookPageId: page.id,
        accessToken: longLivedToken,
        tokenExpiresAt,
        tokenType: 'long_lived',
        niche: 'general' // Default niche
      });
    }

    await account.save();

    // Redirect to frontend success page instead of returning JSON
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/dashboard/accounts?connected=true&username=${username}`);
  } catch (error) {
    logger.error('OAuth callback error:', error.response?.data || error.message);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const errorMessage = encodeURIComponent(error.response?.data?.error?.message || error.message || 'Connection failed');
    res.redirect(`${frontendUrl}/dashboard/accounts?error=${errorMessage}`);
  }
});

// Apply authentication middleware to all other routes
router.use(authenticate);

/**
 * Step 1: Generate OAuth URL for Instagram Graph API
 */
router.get('/oauth-url', (req, res) => {
  // Validate Facebook App ID is configured
  if (!FACEBOOK_APP_ID || FACEBOOK_APP_ID === 'your-facebook-app-id' || FACEBOOK_APP_ID.trim() === '') {
    return res.status(400).json({
      success: false,
      error: 'Facebook App ID not configured',
      message: 'Please set FACEBOOK_APP_ID in your .env file. Get your App ID from https://developers.facebook.com/apps/'
    });
  }

  // Validate App ID format (should be numeric)
  if (!/^\d+$/.test(FACEBOOK_APP_ID)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid Facebook App ID format',
      message: 'Facebook App ID must be a numeric string. Check your .env file.'
    });
  }

  const scopes = [
    'instagram_basic',
    'instagram_content_publish',
    'pages_show_list',
    'pages_read_engagement'
  ].join(',');

  const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
    `client_id=${FACEBOOK_APP_ID}` +
    `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
    `&scope=${scopes}` +
    `&response_type=code` +
    `&state=${req.user._id}`; // Pass user ID in state

  res.json({
    success: true,
    authUrl
  });
});


/**
 * Refresh access token (should be called before expiration)
 */
router.post('/refresh-token/:accountId', async (req, res, next) => {
  try {
    const account = await InstagramAccount.findOne({
      _id: req.params.accountId,
      userId: req.user._id
    });

    if (!account) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }

    if (!account.accessToken) {
      return res.status(400).json({ success: false, error: 'No access token to refresh' });
    }

    // Exchange current token for new long-lived token
    const response = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: FACEBOOK_APP_ID,
        client_secret: FACEBOOK_APP_SECRET,
        fb_exchange_token: account.accessToken
      }
    });

    const newToken = response.data.access_token;
    const expiresIn = response.data.expires_in;
    const tokenExpiresAt = new Date(Date.now() + expiresIn * 1000);

    account.accessToken = newToken;
    account.tokenExpiresAt = tokenExpiresAt;
    await account.save();

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      tokenExpiresAt
    });
  } catch (error) {
    logger.error('Token refresh error:', error.response?.data || error.message);
    next(error);
  }
});

/**
 * Debug endpoint: Check what pages user has access to
 */
router.get('/debug-pages', async (req, res) => {
  try {
    // Get a test token from a recent OAuth attempt
    // This is for debugging only
    const testToken = req.query.token;
    if (!testToken) {
      return res.status(400).json({
        success: false,
        error: 'Token required',
        message: 'Add ?token=YOUR_ACCESS_TOKEN to the URL'
      });
    }

    const results = {
      tokenInfo: null,
      pages: [],
      errors: []
    };

    // Debug token
    try {
      const debugToken = await axios.get('https://graph.facebook.com/v18.0/debug_token', {
        params: {
          input_token: testToken,
          access_token: `${FACEBOOK_APP_ID}|${FACEBOOK_APP_SECRET}`
        }
      });
      results.tokenInfo = debugToken.data.data;
    } catch (error) {
      results.errors.push(`Token debug failed: ${error.message}`);
    }

    // Try different methods to get pages
    const methods = [
      { name: '/me/accounts', url: 'https://graph.facebook.com/v18.0/me/accounts', params: { fields: 'id,name,access_token,instagram_business_account' } },
      { name: '/me?fields=accounts', url: 'https://graph.facebook.com/v18.0/me', params: { fields: 'accounts{id,name,access_token,instagram_business_account}' } },
      { name: '/me/businesses', url: 'https://graph.facebook.com/v18.0/me/businesses', params: { fields: 'owned_pages{id,name,instagram_business_account}' } }
    ];

    for (const method of methods) {
      try {
        const response = await axios.get(method.url, {
          params: {
            ...method.params,
            access_token: testToken
          }
        });
        results.pages.push({
          method: method.name,
          success: true,
          data: response.data
        });
      } catch (error) {
        results.pages.push({
          method: method.name,
          success: false,
          error: error.response?.data || error.message
        });
      }
    }

    res.json({
      success: true,
      results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Validate token for an account
 */
router.get('/validate-token/:accountId', async (req, res, next) => {
  try {
    const account = await InstagramAccount.findOne({
      _id: req.params.accountId,
      userId: req.user._id
    });

    if (!account) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }

    if (!account.accessToken) {
      return res.json({ success: false, valid: false, error: 'No access token' });
    }

    const api = new InstagramGraphAPI(account);
    const validation = await api.validateToken();

    res.json(validation);
  } catch (error) {
    next(error);
  }
});

module.exports = router;


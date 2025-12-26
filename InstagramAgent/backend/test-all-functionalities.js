/**
 * Complete Functionality Test Suite
 * Tests ALL features of the Instagram Agent
 */

require('dotenv').config();
const axios = require('axios');
const mongoose = require('mongoose');

const API_URL = process.env.API_URL || 'http://localhost:3001';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/instagrowth';

const results = {
  authentication: {},
  accounts: {},
  content: {},
  scheduler: {},
  compliance: {},
  monetization: {},
  analytics: {},
  instagram: {},
  security: {}
};

let authToken = null;
let testUserId = null;
let testAccountId = null;
let testPostId = null;

console.log('🧪 Complete Functionality Test Suite\n');
console.log('='.repeat(70));

// ============================================================================
// AUTHENTICATION FUNCTIONALITY
// ============================================================================

async function testAuthentication() {
  console.log('\n🔐 Testing Authentication Functionality\n');

  const testEmail = `test${Date.now()}@instagrowth.test`;

  // Test 1: Registration
  console.log('1. User Registration...');
  try {
    const response = await axios.post(`${API_URL}/api/auth/register`, {
      email: testEmail,
      password: 'testpass123',
      name: 'Test User'
    });

    if (response.data.success && response.data.token) {
      authToken = response.data.token;
      testUserId = response.data.user.id;
      console.log('   ✅ Registration successful');
      console.log(`   User ID: ${testUserId}`);
      results.authentication.register = true;
    } else {
      throw new Error('Registration failed');
    }
  } catch (error) {
    console.log(`   ❌ Registration failed: ${error.response?.data?.error || error.message}`);
    results.authentication.register = false;
    return;
  }

  // Test 2: Login
  console.log('\n2. User Login...');
  try {
    const response = await axios.post(`${API_URL}/api/auth/login`, {
      email: testEmail,
      password: 'testpass123'
    });

    if (response.data.success && response.data.token) {
      authToken = response.data.token;
      console.log('   ✅ Login successful');
      results.authentication.login = true;
    } else {
      throw new Error('Login failed');
    }
  } catch (error) {
    console.log(`   ❌ Login failed: ${error.response?.data?.error || error.message}`);
    results.authentication.login = false;
  }

  // Test 3: Get Current User
  console.log('\n3. Get Current User...');
  try {
    const response = await axios.get(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success && response.data.user) {
      console.log('   ✅ Get current user successful');
      console.log(`   Email: ${response.data.user.email}`);
      results.authentication.getMe = true;
    }
  } catch (error) {
    console.log(`   ❌ Get current user failed: ${error.response?.data?.error || error.message}`);
    results.authentication.getMe = false;
  }
}

// ============================================================================
// ACCOUNT MANAGEMENT FUNCTIONALITY
// ============================================================================

async function testAccounts() {
  console.log('\n\n📱 Testing Account Management Functionality\n');

  if (!authToken) return;

  // Test 1: Create Instagram Account
  console.log('1. Create Instagram Account...');
  try {
    const { encrypt } = require('./src/utils/encryption');
    const encryptedToken = encrypt('test_instagram_token_12345');

    const response = await axios.post(
      `${API_URL}/api/accounts`,
      {
        username: 'test_instagram_account',
        niche: 'testing',
        igAccountId: 'test_ig_id_123',
        accessToken: encryptedToken,
        tokenExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
        tokenType: 'long_lived',
        complianceSettings: {
          minDelaySeconds: 30,
          maxDelaySeconds: 300,
          actionsPerHour: 20,
          maxDailyActions: 50
        }
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      testAccountId = response.data.account._id;
      console.log('   ✅ Account created');
      console.log(`   Account ID: ${testAccountId}`);
      results.accounts.create = true;
    }
  } catch (error) {
    console.log(`   ❌ Create account failed: ${error.response?.data?.error || error.message}`);
    results.accounts.create = false;
    return;
  }

  // Test 2: Get All Accounts
  console.log('\n2. Get All Accounts...');
  try {
    const response = await axios.get(`${API_URL}/api/accounts`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success && Array.isArray(response.data.accounts)) {
      console.log(`   ✅ Retrieved ${response.data.accounts.length} account(s)`);
      results.accounts.getAll = true;
    }
  } catch (error) {
    console.log(`   ❌ Get accounts failed: ${error.response?.data?.error || error.message}`);
    results.accounts.getAll = false;
  }

  // Test 3: Update Account
  if (testAccountId) {
    console.log('\n3. Update Account...');
    try {
      const response = await axios.put(
        `${API_URL}/api/accounts/${testAccountId}`,
        {
          niche: 'updated_niche',
          isActive: true
        },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (response.data.success) {
        console.log('   ✅ Account updated');
        results.accounts.update = true;
      }
    } catch (error) {
      console.log(`   ❌ Update account failed: ${error.response?.data?.error || error.message}`);
      results.accounts.update = false;
    }
  }
}

// ============================================================================
// CONTENT MANAGEMENT FUNCTIONALITY
// ============================================================================

async function testContent() {
  console.log('\n\n📝 Testing Content Management Functionality\n');

  if (!authToken || !testAccountId) return;

  // Test 1: Create Immediate Post
  console.log('1. Create Immediate Post...');
  try {
    const response = await axios.post(
      `${API_URL}/api/posts`,
      {
        accountId: testAccountId,
        type: 'post',
        caption: '🧪 Test immediate post - Complete functionality test',
        imageUrl: 'https://via.placeholder.com/1080x1080?text=Test+Post',
        hashtags: ['#test', '#instagrowth', '#functionality'],
        postImmediately: true
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      testPostId = response.data.content.id;
      console.log('   ✅ Immediate post created');
      console.log(`   Post ID: ${testPostId}`);
      console.log(`   Job ID: ${response.data.jobId}`);
      results.content.createImmediate = true;
    }
  } catch (error) {
    console.log(`   ❌ Create immediate post failed: ${error.response?.data?.error || error.message}`);
    results.content.createImmediate = false;
  }

  // Test 2: Create Scheduled Post
  console.log('\n2. Create Scheduled Post...');
  try {
    const scheduledFor = new Date(Date.now() + 2 * 60 * 60 * 1000);
    const response = await axios.post(
      `${API_URL}/api/posts`,
      {
        accountId: testAccountId,
        type: 'post',
        caption: '📅 Test scheduled post - Complete functionality test',
        imageUrl: 'https://via.placeholder.com/1080x1080?text=Scheduled',
        hashtags: ['#test', '#scheduled'],
        scheduledFor: scheduledFor.toISOString()
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      console.log('   ✅ Scheduled post created');
      console.log(`   Scheduled for: ${scheduledFor.toLocaleString()}`);
      results.content.createScheduled = true;
    }
  } catch (error) {
    console.log(`   ❌ Create scheduled post failed: ${error.response?.data?.error || error.message}`);
    results.content.createScheduled = false;
  }

  // Test 3: Get All Posts
  console.log('\n3. Get All Posts...');
  try {
    const response = await axios.get(`${API_URL}/api/posts`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success && Array.isArray(response.data.posts)) {
      console.log(`   ✅ Retrieved ${response.data.posts.length} post(s)`);
      results.content.getAll = true;
    }
  } catch (error) {
    console.log(`   ❌ Get posts failed: ${error.response?.data?.error || error.message}`);
    results.content.getAll = false;
  }

  // Test 4: Get Specific Post
  if (testPostId) {
    console.log('\n4. Get Specific Post...');
    try {
      const response = await axios.get(`${API_URL}/api/posts/${testPostId}`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      if (response.data.success) {
        console.log('   ✅ Post retrieved');
        console.log(`   Status: ${response.data.post.status}`);
        results.content.getOne = true;
      }
    } catch (error) {
      console.log(`   ❌ Get post failed: ${error.response?.data?.error || error.message}`);
      results.content.getOne = false;
    }
  }

  // Test 5: Create Content via Content API
  console.log('\n5. Create Content via Content API...');
  try {
    const response = await axios.post(
      `${API_URL}/api/content`,
      {
        accountId: testAccountId,
        type: 'post',
        caption: 'Test via content API',
        imageUrl: 'https://via.placeholder.com/1080x1080',
        hashtags: ['#test'],
        scheduledFor: new Date().toISOString(),
        useAI: false
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      console.log('   ✅ Content created via content API');
      results.content.createViaAPI = true;
    }
  } catch (error) {
    console.log(`   ❌ Create content via API failed: ${error.response?.data?.error || error.message}`);
    results.content.createViaAPI = false;
  }
}

// ============================================================================
// SCHEDULER FUNCTIONALITY
// ============================================================================

async function testScheduler() {
  console.log('\n\n⏰ Testing Scheduler Functionality\n');

  if (!authToken || !testPostId) return;

  // Test 1: Schedule Content
  console.log('1. Schedule Content...');
  try {
    const response = await axios.post(
      `${API_URL}/api/scheduler/schedule`,
      {
        contentId: testPostId
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      console.log('   ✅ Content scheduled');
      results.scheduler.schedule = true;
    }
  } catch (error) {
    // May fail if already scheduled
    console.log(`   ⚠️  Schedule: ${error.response?.data?.error || error.message}`);
    results.scheduler.schedule = false;
  }

  // Test 2: Get Scheduled Content
  console.log('\n2. Get Scheduled Content...');
  try {
    const response = await axios.get(`${API_URL}/api/scheduler/scheduled`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      console.log(`   ✅ Retrieved ${response.data.content?.length || 0} scheduled post(s)`);
      results.scheduler.getScheduled = true;
    }
  } catch (error) {
    console.log(`   ❌ Get scheduled failed: ${error.response?.data?.error || error.message}`);
    results.scheduler.getScheduled = false;
  }

  // Test 3: Queue Status
  console.log('\n3. Queue Status...');
  try {
    const { contentQueue } = require('./src/workers/scheduler.worker');
    const waiting = await contentQueue.getWaitingCount();
    const active = await contentQueue.getActiveCount();
    const completed = await contentQueue.getCompletedCount();
    const failed = await contentQueue.getFailedCount();

    console.log(`   ✅ Queue status retrieved`);
    console.log(`   Waiting: ${waiting}, Active: ${active}, Completed: ${completed}, Failed: ${failed}`);
    results.scheduler.queueStatus = true;
  } catch (error) {
    console.log(`   ❌ Queue status failed: ${error.message}`);
    results.scheduler.queueStatus = false;
  }
}

// ============================================================================
// COMPLIANCE FUNCTIONALITY
// ============================================================================

async function testCompliance() {
  console.log('\n\n🛡️  Testing Compliance Functionality\n');

  if (!authToken || !testAccountId) return;

  // Test 1: Check Compliance
  console.log('1. Check Compliance...');
  try {
    const response = await axios.get(
      `${API_URL}/api/compliance/check/${testAccountId}`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      console.log('   ✅ Compliance check successful');
      console.log(`   Allowed: ${response.data.compliance.allowed}`);
      results.compliance.check = true;
    }
  } catch (error) {
    console.log(`   ❌ Compliance check failed: ${error.response?.data?.error || error.message}`);
    results.compliance.check = false;
  }

  // Test 2: Pause Account
  console.log('\n2. Pause Account...');
  try {
    const response = await axios.post(
      `${API_URL}/api/compliance/pause/${testAccountId}`,
      {
        reason: 'Test pause'
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      console.log('   ✅ Account paused');
      results.compliance.pause = true;
    }
  } catch (error) {
    console.log(`   ❌ Pause account failed: ${error.response?.data?.error || error.message}`);
    results.compliance.pause = false;
  }

  // Test 3: Resume Account
  console.log('\n3. Resume Account...');
  try {
    const response = await axios.post(
      `${API_URL}/api/compliance/resume/${testAccountId}`,
      {},
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      console.log('   ✅ Account resumed');
      results.compliance.resume = true;
    }
  } catch (error) {
    console.log(`   ❌ Resume account failed: ${error.response?.data?.error || error.message}`);
    results.compliance.resume = false;
  }
}

// ============================================================================
// MONETIZATION FUNCTIONALITY
// ============================================================================

async function testMonetization() {
  console.log('\n\n💰 Testing Monetization Functionality\n');

  if (!authToken || !testAccountId) return;

  // Test 1: Create Affiliate Link
  console.log('1. Create Affiliate Link...');
  try {
    const response = await axios.post(
      `${API_URL}/api/monetization/affiliates`,
      {
        accountId: testAccountId,
        url: 'https://example.com/product',
        platform: 'amazon',
        affiliateId: 'test-affiliate-123'
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      console.log('   ✅ Affiliate link created');
      results.monetization.createAffiliate = true;
    }
  } catch (error) {
    console.log(`   ❌ Create affiliate failed: ${error.response?.data?.error || error.message}`);
    results.monetization.createAffiliate = false;
  }

  // Test 2: Get Affiliate Links
  console.log('\n2. Get Affiliate Links...');
  try {
    const response = await axios.get(`${API_URL}/api/monetization/affiliates`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      console.log(`   ✅ Retrieved ${response.data.links?.length || 0} affiliate link(s)`);
      results.monetization.getAffiliates = true;
    }
  } catch (error) {
    console.log(`   ❌ Get affiliates failed: ${error.response?.data?.error || error.message}`);
    results.monetization.getAffiliates = false;
  }

  // Test 3: Create Client
  console.log('\n3. Create Client...');
  try {
    const response = await axios.post(
      `${API_URL}/api/monetization/clients`,
      {
        name: 'Test Client',
        email: 'client@test.com',
        subscriptionPlan: 'premium',
        monthlyFee: 99.99
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      console.log('   ✅ Client created');
      results.monetization.createClient = true;
    }
  } catch (error) {
    console.log(`   ❌ Create client failed: ${error.response?.data?.error || error.message}`);
    results.monetization.createClient = false;
  }

  // Test 4: Get Revenue Summary
  console.log('\n4. Get Revenue Summary...');
  try {
    const response = await axios.get(`${API_URL}/api/monetization/revenue`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      console.log('   ✅ Revenue summary retrieved');
      console.log(`   Total: $${response.data.revenue?.total || 0}`);
      results.monetization.getRevenue = true;
    }
  } catch (error) {
    console.log(`   ❌ Get revenue failed: ${error.response?.data?.error || error.message}`);
    results.monetization.getRevenue = false;
  }
}

// ============================================================================
// ANALYTICS FUNCTIONALITY
// ============================================================================

async function testAnalytics() {
  console.log('\n\n📊 Testing Analytics Functionality\n');

  if (!authToken || !testAccountId) return;

  // Test 1: Get Account Analytics
  console.log('1. Get Account Analytics...');
  try {
    const response = await axios.get(
      `${API_URL}/api/analytics/account/${testAccountId}`,
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (response.data.success) {
      console.log('   ✅ Account analytics retrieved');
      console.log(`   Total Reach: ${response.data.totals?.reach || 0}`);
      console.log(`   CTR: ${response.data.totals?.ctr || 0}%`);
      results.analytics.accountAnalytics = true;
    }
  } catch (error) {
    console.log(`   ❌ Get account analytics failed: ${error.response?.data?.error || error.message}`);
    results.analytics.accountAnalytics = false;
  }

  // Test 2: Get Content Analytics
  if (testPostId) {
    console.log('\n2. Get Content Analytics...');
    try {
      const response = await axios.get(
        `${API_URL}/api/analytics/content/${testPostId}`,
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (response.data.success) {
        console.log('   ✅ Content analytics retrieved');
        results.analytics.contentAnalytics = true;
      }
    } catch (error) {
      console.log(`   ❌ Get content analytics failed: ${error.response?.data?.error || error.message}`);
      results.analytics.contentAnalytics = false;
    }
  }
}

// ============================================================================
// INSTAGRAM API FUNCTIONALITY
// ============================================================================

async function testInstagramAPI() {
  console.log('\n\n📸 Testing Instagram API Functionality\n');

  if (!authToken || !testAccountId) return;

  // Test 1: Get OAuth URL
  console.log('1. Get Instagram OAuth URL...');
  try {
    const response = await axios.get(`${API_URL}/api/instagram-auth/oauth-url`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success && response.data.authUrl) {
      console.log('   ✅ OAuth URL generated');
      console.log(`   URL: ${response.data.authUrl.substring(0, 50)}...`);
      results.instagram.oauthUrl = true;
    }
  } catch (error) {
    console.log(`   ⚠️  OAuth URL: ${error.response?.data?.error || error.message}`);
    results.instagram.oauthUrl = false;
  }

  // Test 2: Get Instagram Accounts
  console.log('\n2. Get Instagram Accounts...');
  try {
    const response = await axios.get(`${API_URL}/api/instagram/accounts`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      console.log(`   ✅ Retrieved ${response.data.accounts?.length || 0} Instagram account(s)`);
      results.instagram.getAccounts = true;
    }
  } catch (error) {
    console.log(`   ❌ Get Instagram accounts failed: ${error.response?.data?.error || error.message}`);
    results.instagram.getAccounts = false;
  }
}

// ============================================================================
// SECURITY FUNCTIONALITY
// ============================================================================

async function testSecurity() {
  console.log('\n\n🔒 Testing Security Functionality\n');

  // Test 1: Token Encryption
  console.log('1. Token Encryption...');
  try {
    const { encrypt, decrypt } = require('./src/utils/encryption');
    const testToken = 'sensitive_token_data_12345';
    const encrypted = encrypt(testToken);
    const decrypted = decrypt(encrypted);

    if (decrypted === testToken && encrypted !== testToken) {
      console.log('   ✅ Token encryption working');
      results.security.encryption = true;
    } else {
      throw new Error('Encryption not working');
    }
  } catch (error) {
    console.log(`   ❌ Encryption test failed: ${error.message}`);
    results.security.encryption = false;
  }

  // Test 2: Protected Routes
  console.log('\n2. Protected Routes (without token)...');
  try {
    await axios.get(`${API_URL}/api/accounts`);
    console.log('   ❌ Should have failed without token');
    results.security.protectedRoutes = false;
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('   ✅ Protected routes require authentication');
      results.security.protectedRoutes = true;
    } else {
      console.log(`   ⚠️  Unexpected error: ${error.message}`);
      results.security.protectedRoutes = false;
    }
  }

  // Test 3: Health Endpoint (public)
  console.log('\n3. Public Health Endpoint...');
  try {
    const response = await axios.get(`${API_URL}/health`);
    if (response.data.status === 'ok') {
      console.log('   ✅ Health endpoint accessible without auth');
      results.security.healthPublic = true;
    }
  } catch (error) {
    console.log(`   ❌ Health endpoint failed: ${error.message}`);
    results.security.healthPublic = false;
  }
}

// ============================================================================
// CLEANUP
// ============================================================================

async function cleanup() {
  console.log('\n\n🧹 Cleanup...');
  
  try {
    const User = require('./src/models/User');
    const InstagramAccount = require('./src/models/InstagramAccount');
    const Content = require('./src/models/Content');
    const { AffiliateLink, Client } = require('./src/models/Monetization');

    if (testUserId) {
      await Content.deleteMany({ userId: testUserId });
      await InstagramAccount.deleteMany({ userId: testUserId });
      await AffiliateLink.deleteMany({ userId: testUserId });
      await Client.deleteMany({ userId: testUserId });
      await User.deleteMany({ _id: testUserId });
      console.log('   ✅ Test data cleaned up');
    }
  } catch (error) {
    console.log(`   ⚠️  Cleanup warning: ${error.message}`);
  }
}

// ============================================================================
// MAIN TEST RUNNER
// ============================================================================

async function runAllTests() {
  try {
    await mongoose.connect(MONGODB_URI);

    await testAuthentication();
    await testAccounts();
    await testContent();
    await testScheduler();
    await testCompliance();
    await testMonetization();
    await testAnalytics();
    await testInstagramAPI();
    await testSecurity();

    // Final Summary
    console.log('\n\n' + '='.repeat(70));
    console.log('📊 COMPLETE FUNCTIONALITY TEST SUMMARY');
    console.log('='.repeat(70));

    const printSection = (title, section) => {
      console.log(`\n${title}:`);
      Object.entries(section).forEach(([key, value]) => {
        const status = value === true ? '✅' : value === false ? '❌' : '⚠️';
        console.log(`   ${key.padEnd(30)}: ${status}`);
      });
    };

    printSection('🔐 Authentication', results.authentication);
    printSection('📱 Accounts', results.accounts);
    printSection('📝 Content', results.content);
    printSection('⏰ Scheduler', results.scheduler);
    printSection('🛡️  Compliance', results.compliance);
    printSection('💰 Monetization', results.monetization);
    printSection('📊 Analytics', results.analytics);
    printSection('📸 Instagram API', results.instagram);
    printSection('🔒 Security', results.security);

    // Overall Status
    const allSections = [
      results.authentication,
      results.accounts,
      results.content,
      results.scheduler,
      results.compliance,
      results.monetization,
      results.analytics,
      results.instagram,
      results.security
    ];

    const totalTests = allSections.reduce((sum, section) => sum + Object.keys(section).length, 0);
    const passedTests = allSections.reduce((sum, section) => 
      sum + Object.values(section).filter(v => v === true).length, 0);

    console.log('\n' + '='.repeat(70));
    console.log(`Total Tests: ${totalTests}`);
    console.log(`Passed: ${passedTests}`);
    console.log(`Failed: ${totalTests - passedTests}`);
    console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    console.log('='.repeat(70));

    if (passedTests === totalTests) {
      console.log('\n🎉 ALL FUNCTIONALITIES TESTED AND WORKING!');
      process.exit(0);
    } else {
      console.log('\n⚠️  SOME FUNCTIONALITIES NEED ATTENTION');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ Test suite error:', error);
    process.exit(1);
  } finally {
    await cleanup();
    await mongoose.connection.close();
  }
}

runAllTests();


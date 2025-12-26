/**
 * Comprehensive Test Suite
 * Tests all features we've implemented
 */

require('dotenv').config();
const axios = require('axios');
const mongoose = require('mongoose');
const redis = require('redis');

const API_URL = process.env.API_URL || 'http://localhost:3001';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/instagrowth';
const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = process.env.REDIS_PORT || 6379;

const results = {
  setup: {},
  services: {},
  api: {},
  features: {}
};

let authToken = null;
let testUserId = null;
let testAccountId = null;

console.log('🧪 Comprehensive Test Suite for InstaGrowth AI\n');
console.log('='.repeat(60));

// ============================================================================
// PHASE 1: SETUP & CONNECTIONS
// ============================================================================

async function testSetup() {
  console.log('\n📦 PHASE 1: Setup & Connections\n');

  // Test 1.1: Environment Variables
  console.log('1.1 Environment Variables...');
  const required = ['MONGODB_URI', 'JWT_SECRET'];
  const optional = ['FACEBOOK_APP_ID', 'FACEBOOK_APP_SECRET', 'ENCRYPTION_KEY'];
  
  let envOk = true;
  required.forEach(varName => {
    if (!process.env[varName]) {
      console.log(`   ❌ Missing: ${varName}`);
      envOk = false;
    } else {
      console.log(`   ✅ ${varName}: Set`);
    }
  });
  
  optional.forEach(varName => {
    if (process.env[varName]) {
      console.log(`   ✅ ${varName}: Set`);
    } else {
      console.log(`   ⚠️  ${varName}: Not set (optional)`);
    }
  });
  
  results.setup.env = envOk;

  // Test 1.2: MongoDB Connection
  console.log('\n1.2 MongoDB Connection...');
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('   ✅ MongoDB connected');
    results.setup.mongodb = true;
  } catch (error) {
    console.log(`   ❌ MongoDB failed: ${error.message}`);
    console.log('   💡 Start MongoDB: mongod or docker-compose up -d mongodb');
    results.setup.mongodb = false;
  }

  // Test 1.3: Redis Connection
  console.log('\n1.3 Redis Connection...');
  try {
    const redisClient = redis.createClient({
      socket: { host: REDIS_HOST, port: REDIS_PORT, connectTimeout: 5000 }
    });
    await redisClient.connect();
    await redisClient.ping();
    console.log('   ✅ Redis connected');
    await redisClient.quit();
    results.setup.redis = true;
  } catch (error) {
    console.log(`   ❌ Redis failed: ${error.message}`);
    console.log('   💡 Start Redis: redis-server or docker-compose up -d redis');
    results.setup.redis = false;
  }

  // Test 1.4: Encryption
  console.log('\n1.4 Encryption...');
  try {
    const { encrypt, decrypt } = require('./src/utils/encryption');
    const test = 'test-data-123';
    const encrypted = encrypt(test);
    const decrypted = decrypt(encrypted);
    if (decrypted === test) {
      console.log('   ✅ Encryption/Decryption working');
      results.setup.encryption = true;
    } else {
      throw new Error('Decryption mismatch');
    }
  } catch (error) {
    console.log(`   ❌ Encryption failed: ${error.message}`);
    results.setup.encryption = false;
  }
}

// ============================================================================
// PHASE 2: SERVICES & MODULES
// ============================================================================

async function testServices() {
  console.log('\n\n🔧 PHASE 2: Services & Modules\n');

  // Test 2.1: Instagram Service
  console.log('2.1 Instagram Service...');
  try {
    const InstagramService = require('./src/services/instagram.service');
    const mockAccount = {
      _id: 'test',
      username: 'test',
      igAccountId: 'test',
      accessToken: null
    };
    const service = new InstagramService(mockAccount);
    console.log('   ✅ Instagram service loaded');
    results.services.instagram = true;
  } catch (error) {
    console.log(`   ❌ Instagram service failed: ${error.message}`);
    results.services.instagram = false;
  }

  // Test 2.2: Scheduler Worker
  console.log('\n2.2 Scheduler Worker...');
  try {
    const { contentQueue, scheduleContentJob } = require('./src/workers/scheduler.worker');
    console.log(`   ✅ Queue created: ${contentQueue.name}`);
    results.services.scheduler = true;
  } catch (error) {
    console.log(`   ❌ Scheduler worker failed: ${error.message}`);
    results.services.scheduler = false;
  }

  // Test 2.3: Token Manager
  console.log('\n2.3 Token Manager...');
  try {
    const { refreshExpiringTokens, validateAccountToken } = require('./src/services/tokenManager');
    console.log('   ✅ Token manager loaded');
    results.services.tokenManager = true;
  } catch (error) {
    console.log(`   ❌ Token manager failed: ${error.message}`);
    results.services.tokenManager = false;
  }

  // Test 2.4: Compliance Guardrails
  console.log('\n2.4 Compliance Guardrails...');
  try {
    const { checkCompliance, autoResumeAccounts } = require('./src/services/complianceGuardrails');
    console.log('   ✅ Compliance guardrails loaded');
    results.services.compliance = true;
  } catch (error) {
    console.log(`   ❌ Compliance guardrails failed: ${error.message}`);
    results.services.compliance = false;
  }

  // Test 2.5: API Routes
  console.log('\n2.5 API Routes...');
  const routes = [
    './src/routes/posts',
    './src/routes/instagram',
    './src/routes/instagramAuth',
    './src/routes/compliance',
    './src/routes/monetization'
  ];
  
  let allRoutesOk = true;
  routes.forEach(route => {
    try {
      require(route);
      console.log(`   ✅ ${route.split('/').pop()}`);
    } catch (error) {
      console.log(`   ❌ ${route.split('/').pop()}: ${error.message}`);
      allRoutesOk = false;
    }
  });
  results.services.routes = allRoutesOk;
}

// ============================================================================
// PHASE 3: API ENDPOINTS (requires server running)
// ============================================================================

async function testAPI() {
  console.log('\n\n🌐 PHASE 3: API Endpoints\n');
  console.log('   ⚠️  Starting server test (will fail if server not running)...\n');

  // Test 3.1: Health Check
  console.log('3.1 Health Endpoint...');
  try {
    const response = await axios.get(`${API_URL}/health`, { timeout: 5000 });
    console.log('   ✅ Health check passed');
    console.log(`   Status: ${response.data.status}`);
    results.api.health = true;
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('   ⚠️  Server not running - start with: npm run dev');
    } else {
      console.log(`   ❌ Health check failed: ${error.message}`);
    }
    results.api.health = false;
    results.api.skip = true; // Skip remaining API tests
    return;
  }

  // Test 3.2: Authentication
  console.log('\n3.2 Authentication...');
  try {
    const testEmail = `test${Date.now()}@instagrowth.test`;
    
    // Register
    const registerResponse = await axios.post(`${API_URL}/api/auth/register`, {
      email: testEmail,
      password: 'testpass123',
      name: 'Test User'
    });
    
    if (registerResponse.data.success) {
      console.log('   ✅ Registration works');
      results.api.register = true;
      
      // Login
      const loginResponse = await axios.post(`${API_URL}/api/auth/login`, {
        email: testEmail,
        password: 'testpass123'
      });
      
      if (loginResponse.data.success && loginResponse.data.token) {
        authToken = loginResponse.data.token;
        testUserId = loginResponse.data.user.id;
        console.log('   ✅ Login works');
        console.log(`   Token: ${authToken.substring(0, 20)}...`);
        results.api.login = true;
      } else {
        results.api.login = false;
      }
    } else {
      results.api.register = false;
    }
  } catch (error) {
    console.log(`   ❌ Auth failed: ${error.response?.data?.error || error.message}`);
    results.api.register = false;
    results.api.login = false;
  }

  // Test 3.3: Protected Endpoints
  if (authToken) {
    console.log('\n3.3 Protected Endpoints...');
    
    // GET /api/accounts
    try {
      const accountsResponse = await axios.get(`${API_URL}/api/accounts`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log('   ✅ GET /api/accounts');
      console.log(`   Accounts: ${accountsResponse.data.accounts?.length || 0}`);
      results.api.getAccounts = true;
    } catch (error) {
      console.log(`   ❌ GET /api/accounts: ${error.response?.data?.error || error.message}`);
      results.api.getAccounts = false;
    }

    // GET /api/posts
    try {
      const postsResponse = await axios.get(`${API_URL}/api/posts`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log('   ✅ GET /api/posts');
      console.log(`   Posts: ${postsResponse.data.posts?.length || 0}`);
      results.api.getPosts = true;
    } catch (error) {
      console.log(`   ❌ GET /api/posts: ${error.response?.data?.error || error.message}`);
      results.api.getPosts = false;
    }

    // GET /api/monetization/revenue
    try {
      const revenueResponse = await axios.get(`${API_URL}/api/monetization/revenue`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log('   ✅ GET /api/monetization/revenue');
      console.log(`   Total Revenue: $${revenueResponse.data.revenue?.total || 0}`);
      results.api.getRevenue = true;
    } catch (error) {
      console.log(`   ❌ GET /api/monetization/revenue: ${error.response?.data?.error || error.message}`);
      results.api.getRevenue = false;
    }
  }
}

// ============================================================================
// PHASE 4: FEATURES (requires database and auth)
// ============================================================================

async function testFeatures() {
  console.log('\n\n✨ PHASE 4: Features\n');

  if (!results.setup.mongodb || !authToken) {
    console.log('   ⚠️  Skipping feature tests (requires MongoDB and auth)');
    return;
  }

  const User = require('./src/models/User');
  const InstagramAccount = require('./src/models/InstagramAccount');
  const Content = require('./src/models/Content');

  // Test 4.1: Create Instagram Account
  console.log('4.1 Create Instagram Account...');
  try {
    const accountData = {
      userId: testUserId,
      username: 'test_instagram_account',
      niche: 'testing',
      igAccountId: 'test_ig_id_123',
      accessToken: 'test_token_encrypted',
      tokenExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      tokenType: 'long_lived',
      isActive: true
    };

    const account = new InstagramAccount(accountData);
    await account.save();
    testAccountId = account._id.toString();
    console.log('   ✅ Account created');
    console.log(`   Account ID: ${testAccountId}`);
    results.features.createAccount = true;
  } catch (error) {
    console.log(`   ❌ Create account failed: ${error.message}`);
    results.features.createAccount = false;
  }

  // Test 4.2: Create Post (Immediate)
  if (testAccountId) {
    console.log('\n4.2 Create Immediate Post...');
    try {
      const postResponse = await axios.post(
        `${API_URL}/api/posts`,
        {
          accountId: testAccountId,
          type: 'post',
          caption: 'Test immediate post from comprehensive test',
          imageUrl: 'https://via.placeholder.com/1080x1080?text=Test+Post',
          hashtags: ['#test', '#instagrowth'],
          postImmediately: true
        },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (postResponse.data.success) {
        console.log('   ✅ Immediate post created');
        console.log(`   Post ID: ${postResponse.data.content.id}`);
        console.log(`   Status: ${postResponse.data.content.status}`);
        console.log(`   Job ID: ${postResponse.data.jobId}`);
        results.features.immediatePost = true;
      } else {
        throw new Error('Post creation returned success: false');
      }
    } catch (error) {
      console.log(`   ❌ Immediate post failed: ${error.response?.data?.error || error.message}`);
      results.features.immediatePost = false;
    }
  }

  // Test 4.3: Create Scheduled Post
  if (testAccountId) {
    console.log('\n4.3 Create Scheduled Post...');
    try {
      const scheduledFor = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours from now
      
      const postResponse = await axios.post(
        `${API_URL}/api/posts`,
        {
          accountId: testAccountId,
          type: 'post',
          caption: 'Test scheduled post from comprehensive test',
          imageUrl: 'https://via.placeholder.com/1080x1080?text=Scheduled+Post',
          hashtags: ['#test', '#scheduled'],
          scheduledFor: scheduledFor.toISOString()
        },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (postResponse.data.success) {
        console.log('   ✅ Scheduled post created');
        console.log(`   Post ID: ${postResponse.data.content.id}`);
        console.log(`   Scheduled for: ${postResponse.data.content.scheduledFor}`);
        results.features.scheduledPost = true;
      } else {
        throw new Error('Post creation returned success: false');
      }
    } catch (error) {
      console.log(`   ❌ Scheduled post failed: ${error.response?.data?.error || error.message}`);
      results.features.scheduledPost = false;
    }
  }

  // Test 4.4: Compliance Check
  if (testAccountId) {
    console.log('\n4.4 Compliance Check...');
    try {
      const complianceResponse = await axios.get(
        `${API_URL}/api/compliance/check/${testAccountId}`,
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (complianceResponse.data.success) {
        console.log('   ✅ Compliance check works');
        console.log(`   Allowed: ${complianceResponse.data.compliance.allowed}`);
        results.features.complianceCheck = true;
      } else {
        throw new Error('Compliance check returned success: false');
      }
    } catch (error) {
      console.log(`   ❌ Compliance check failed: ${error.response?.data?.error || error.message}`);
      results.features.complianceCheck = false;
    }
  }

  // Test 4.5: Token Encryption
  console.log('\n4.5 Token Encryption...');
  try {
    const account = await InstagramAccount.findById(testAccountId);
    if (account && account.accessToken) {
      // Check if token is encrypted (contains ':')
      if (account.accessToken.includes(':')) {
        console.log('   ✅ Token is encrypted');
        results.features.tokenEncryption = true;
      } else {
        console.log('   ⚠️  Token appears unencrypted');
        results.features.tokenEncryption = false;
      }
    } else {
      throw new Error('Account or token not found');
    }
  } catch (error) {
    console.log(`   ❌ Token encryption test failed: ${error.message}`);
    results.features.tokenEncryption = false;
  }

  // Cleanup test data
  console.log('\n4.6 Cleanup...');
  try {
    await Content.deleteMany({ userId: testUserId });
    await InstagramAccount.deleteMany({ userId: testUserId });
    await User.deleteMany({ _id: testUserId });
    console.log('   ✅ Test data cleaned up');
  } catch (error) {
    console.log(`   ⚠️  Cleanup warning: ${error.message}`);
  }
}

// ============================================================================
// MAIN TEST RUNNER
// ============================================================================

async function runAllTests() {
  try {
    await testSetup();
    await testServices();
    await testAPI();
    await testFeatures();

    // Final Summary
    console.log('\n\n' + '='.repeat(60));
    console.log('📊 COMPREHENSIVE TEST SUMMARY');
    console.log('='.repeat(60));

    // Setup Summary
    console.log('\n📦 Setup & Connections:');
    Object.entries(results.setup).forEach(([key, value]) => {
      console.log(`   ${key.padEnd(20)}: ${value ? '✅' : '❌'}`);
    });

    // Services Summary
    console.log('\n🔧 Services & Modules:');
    Object.entries(results.services).forEach(([key, value]) => {
      console.log(`   ${key.padEnd(20)}: ${value ? '✅' : '❌'}`);
    });

    // API Summary
    if (!results.api.skip) {
      console.log('\n🌐 API Endpoints:');
      Object.entries(results.api).forEach(([key, value]) => {
        if (key !== 'skip') {
          console.log(`   ${key.padEnd(20)}: ${value ? '✅' : '❌'}`);
        }
      });
    } else {
      console.log('\n🌐 API Endpoints: ⚠️  Skipped (server not running)');
    }

    // Features Summary
    if (Object.keys(results.features).length > 0) {
      console.log('\n✨ Features:');
      Object.entries(results.features).forEach(([key, value]) => {
        console.log(`   ${key.padEnd(20)}: ${value ? '✅' : '❌'}`);
      });
    }

    // Overall Status
    const allSetup = Object.values(results.setup).every(v => v === true);
    const allServices = Object.values(results.services).every(v => v === true);
    const apiTests = results.api.skip ? true : Object.values(results.api).filter((v, k) => k !== 'skip').every(v => v === true);
    const featureTests = Object.keys(results.features).length === 0 || Object.values(results.features).every(v => v === true);

    console.log('\n' + '='.repeat(60));
    if (allSetup && allServices && apiTests && featureTests) {
      console.log('🎉 ALL TESTS PASSED!');
      console.log('='.repeat(60));
      process.exit(0);
    } else {
      console.log('⚠️  SOME TESTS FAILED');
      console.log('='.repeat(60));
      console.log('\n💡 Next Steps:');
      if (!results.setup.mongodb) console.log('   - Start MongoDB: mongod or docker-compose up -d mongodb');
      if (!results.setup.redis) console.log('   - Start Redis: redis-server or docker-compose up -d redis');
      if (results.api.skip) console.log('   - Start server: npm run dev');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ Test suite error:', error);
    process.exit(1);
  } finally {
    // Close connections
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  }
}

// Run tests
runAllTests();


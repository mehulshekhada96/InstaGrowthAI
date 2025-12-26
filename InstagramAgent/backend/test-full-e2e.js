/**
 * Full End-to-End Test Suite
 * Tests the complete Instagram Agent system
 */

require('dotenv').config();
const axios = require('axios');
const mongoose = require('mongoose');
const redis = require('redis');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const API_URL = process.env.API_URL || 'http://localhost:3001';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/instagrowth';
const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = process.env.REDIS_PORT || 6379;

let serverProcess = null;
let authToken = null;
let testUserId = null;
let testAccountId = null;

const results = {
  infrastructure: {},
  server: {},
  api: {},
  features: {},
  integration: {}
};

console.log('🚀 Full End-to-End Test Suite for InstaGrowth AI\n');
console.log('='.repeat(70));

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForServer(maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      await axios.get(`${API_URL}/health`, { timeout: 2000 });
      return true;
    } catch (error) {
      await sleep(1000);
    }
  }
  return false;
}

// ============================================================================
// PHASE 1: INFRASTRUCTURE SETUP
// ============================================================================

async function testInfrastructure() {
  console.log('\n📦 PHASE 1: Infrastructure Setup\n');

  // Test 1.1: Environment Variables
  console.log('1.1 Checking Environment Variables...');
  const envFile = path.join(__dirname, '.env');
  if (fs.existsSync(envFile)) {
    console.log('   ✅ .env file exists');
    results.infrastructure.envFile = true;
  } else {
    console.log('   ⚠️  .env file not found');
    console.log('   💡 Creating .env from example...');
    const exampleFile = path.join(__dirname, '.env.example');
    if (fs.existsSync(exampleFile)) {
      fs.copyFileSync(exampleFile, envFile);
      console.log('   ✅ Created .env file (please update with your values)');
    }
    results.infrastructure.envFile = false;
  }

  // Load env again after potential creation
  require('dotenv').config();

  // Test 1.2: MongoDB Connection
  console.log('\n1.2 Testing MongoDB Connection...');
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000
    });
    console.log('   ✅ MongoDB connected');
    results.infrastructure.mongodb = true;
  } catch (error) {
    console.log(`   ❌ MongoDB connection failed: ${error.message}`);
    console.log('   💡 Start MongoDB: mongod or docker-compose up -d mongodb');
    results.infrastructure.mongodb = false;
  }

  // Test 1.3: Redis Connection
  console.log('\n1.3 Testing Redis Connection...');
  try {
    const redisClient = redis.createClient({
      socket: {
        host: REDIS_HOST,
        port: REDIS_PORT,
        connectTimeout: 5000
      }
    });
    await redisClient.connect();
    await redisClient.ping();
    console.log('   ✅ Redis connected');
    await redisClient.quit();
    results.infrastructure.redis = true;
  } catch (error) {
    console.log(`   ❌ Redis connection failed: ${error.message}`);
    console.log('   💡 Start Redis: redis-server or docker-compose up -d redis');
    results.infrastructure.redis = false;
  }

  // Test 1.4: Required Environment Variables
  console.log('\n1.4 Checking Required Environment Variables...');
  const required = {
    'MONGODB_URI': process.env.MONGODB_URI,
    'JWT_SECRET': process.env.JWT_SECRET
  };

  let envOk = true;
  Object.entries(required).forEach(([key, value]) => {
    if (value && value !== `your-${key.toLowerCase().replace('_', '-')}-here`) {
      console.log(`   ✅ ${key}: Set`);
    } else {
      console.log(`   ⚠️  ${key}: Not set or using default`);
      envOk = false;
    }
  });
  results.infrastructure.envVars = envOk;
}

// ============================================================================
// PHASE 2: SERVER STARTUP
// ============================================================================

async function startServer() {
  console.log('\n\n🖥️  PHASE 2: Server Startup\n');

  if (!results.infrastructure.mongodb || !results.infrastructure.redis) {
    console.log('   ⚠️  Skipping server startup (MongoDB or Redis not available)');
    results.server.started = false;
    return;
  }

  console.log('2.1 Starting Backend Server...');
  
  return new Promise((resolve) => {
    serverProcess = spawn('node', ['src/server.js'], {
      cwd: __dirname,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, NODE_ENV: 'test' }
    });

    let serverOutput = '';
    let errorOutput = '';

    serverProcess.stdout.on('data', (data) => {
      serverOutput += data.toString();
      if (data.toString().includes('Server running')) {
        console.log('   ✅ Server started');
        results.server.started = true;
      }
    });

    serverProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    serverProcess.on('error', (error) => {
      console.log(`   ❌ Server failed to start: ${error.message}`);
      results.server.started = false;
      resolve();
    });

    // Wait for server to be ready
    setTimeout(async () => {
      const isReady = await waitForServer(10);
      if (isReady) {
        console.log('   ✅ Server is ready');
        results.server.ready = true;
      } else {
        console.log('   ⚠️  Server may not be ready yet');
        results.server.ready = false;
      }
      resolve();
    }, 3000);
  });
}

// ============================================================================
// PHASE 3: API ENDPOINTS
// ============================================================================

async function testAPIEndpoints() {
  console.log('\n\n🌐 PHASE 3: API Endpoints\n');

  if (!results.server.ready) {
    console.log('   ⚠️  Skipping API tests (server not ready)');
    return;
  }

  // Test 3.1: Health Check
  console.log('3.1 Health Endpoint...');
  try {
    const response = await axios.get(`${API_URL}/health`, { timeout: 5000 });
    console.log('   ✅ Health check passed');
    console.log(`   Status: ${response.data.status}`);
    console.log(`   Database: ${response.data.database || 'unknown'}`);
    console.log(`   Redis: ${response.data.redis || 'unknown'}`);
    results.api.health = true;
  } catch (error) {
    console.log(`   ❌ Health check failed: ${error.message}`);
    results.api.health = false;
    return;
  }

  // Test 3.2: Authentication Flow
  console.log('\n3.2 Authentication Flow...');
  try {
    const testEmail = `test${Date.now()}@instagrowth.test`;
    
    // Register
    console.log('   Registering test user...');
    const registerResponse = await axios.post(`${API_URL}/api/auth/register`, {
      email: testEmail,
      password: 'testpass123',
      name: 'Test User'
    });
    
    if (registerResponse.data.success) {
      console.log('   ✅ Registration successful');
      results.api.register = true;
      authToken = registerResponse.data.token;
      testUserId = registerResponse.data.user.id;
    } else {
      throw new Error('Registration returned success: false');
    }

    // Login
    console.log('   Logging in...');
    const loginResponse = await axios.post(`${API_URL}/api/auth/login`, {
      email: testEmail,
      password: 'testpass123'
    });
    
    if (loginResponse.data.success && loginResponse.data.token) {
      console.log('   ✅ Login successful');
      authToken = loginResponse.data.token;
      results.api.login = true;
    } else {
      throw new Error('Login returned success: false');
    }

    // Get Current User
    console.log('   Getting current user...');
    const meResponse = await axios.get(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (meResponse.data.success) {
      console.log('   ✅ Get current user successful');
      results.api.getMe = true;
    }
  } catch (error) {
    console.log(`   ❌ Auth flow failed: ${error.response?.data?.error || error.message}`);
    results.api.register = false;
    results.api.login = false;
  }

  // Test 3.3: Account Management
  if (authToken) {
    console.log('\n3.3 Account Management...');
    
    // Get Accounts (empty initially)
    try {
      const accountsResponse = await axios.get(`${API_URL}/api/accounts`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log('   ✅ GET /api/accounts');
      console.log(`   Accounts: ${accountsResponse.data.accounts?.length || 0}`);
      results.api.getAccounts = true;
    } catch (error) {
      console.log(`   ❌ GET /api/accounts failed: ${error.response?.data?.error || error.message}`);
      results.api.getAccounts = false;
    }
  }

  // Test 3.4: Post Management
  if (authToken) {
    console.log('\n3.4 Post Management...');
    
    // Get Posts (empty initially)
    try {
      const postsResponse = await axios.get(`${API_URL}/api/posts`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log('   ✅ GET /api/posts');
      console.log(`   Posts: ${postsResponse.data.posts?.length || 0}`);
      results.api.getPosts = true;
    } catch (error) {
      console.log(`   ❌ GET /api/posts failed: ${error.response?.data?.error || error.message}`);
      results.api.getPosts = false;
    }
  }

  // Test 3.5: Monetization
  if (authToken) {
    console.log('\n3.5 Monetization Endpoints...');
    
    try {
      const revenueResponse = await axios.get(`${API_URL}/api/monetization/revenue`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log('   ✅ GET /api/monetization/revenue');
      console.log(`   Total Revenue: $${revenueResponse.data.revenue?.total || 0}`);
      results.api.getRevenue = true;
    } catch (error) {
      console.log(`   ❌ GET /api/monetization/revenue failed: ${error.response?.data?.error || error.message}`);
      results.api.getRevenue = false;
    }
  }
}

// ============================================================================
// PHASE 4: FEATURE TESTS
// ============================================================================

async function testFeatures() {
  console.log('\n\n✨ PHASE 4: Feature Tests\n');

  if (!authToken || !results.infrastructure.mongodb) {
    console.log('   ⚠️  Skipping feature tests (requires auth and database)');
    return;
  }

  const User = require('./src/models/User');
  const InstagramAccount = require('./src/models/InstagramAccount');
  const Content = require('./src/models/Content');

  // Test 4.1: Create Instagram Account
  console.log('4.1 Create Instagram Account...');
  try {
    const { encrypt } = require('./src/utils/encryption');
    const testToken = encrypt('test_token_12345');
    
    const accountData = {
      userId: testUserId,
      username: 'test_instagram_account',
      niche: 'testing',
      igAccountId: 'test_ig_id_123',
      accessToken: testToken,
      tokenExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      tokenType: 'long_lived',
      isActive: true
    };

    const account = new InstagramAccount(accountData);
    await account.save();
    testAccountId = account._id.toString();
    console.log('   ✅ Account created');
    console.log(`   Account ID: ${testAccountId}`);
    console.log(`   Username: ${account.username}`);
    console.log(`   Token encrypted: ${account.accessToken.includes(':') ? 'Yes' : 'No'}`);
    results.features.createAccount = true;
  } catch (error) {
    console.log(`   ❌ Create account failed: ${error.message}`);
    results.features.createAccount = false;
  }

  // Test 4.2: Create Immediate Post
  if (testAccountId) {
    console.log('\n4.2 Create Immediate Post...');
    try {
      const postResponse = await axios.post(
        `${API_URL}/api/posts`,
        {
          accountId: testAccountId,
          type: 'post',
          caption: '🧪 Test immediate post from E2E test suite',
          imageUrl: 'https://via.placeholder.com/1080x1080?text=Test+Post',
          hashtags: ['#test', '#instagrowth', '#e2e'],
          postImmediately: true
        },
        {
          headers: { Authorization: `Bearer ${authToken}` },
          timeout: 10000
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
      const scheduledFor = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours
      
      const postResponse = await axios.post(
        `${API_URL}/api/posts`,
        {
          accountId: testAccountId,
          type: 'post',
          caption: '📅 Test scheduled post from E2E test suite',
          imageUrl: 'https://via.placeholder.com/1080x1080?text=Scheduled+Post',
          hashtags: ['#test', '#scheduled'],
          scheduledFor: scheduledFor.toISOString()
        },
        {
          headers: { Authorization: `Bearer ${authToken}` },
          timeout: 10000
        }
      );

      if (postResponse.data.success) {
        console.log('   ✅ Scheduled post created');
        console.log(`   Post ID: ${postResponse.data.content.id}`);
        console.log(`   Scheduled for: ${new Date(postResponse.data.content.scheduledFor).toLocaleString()}`);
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
        if (!complianceResponse.data.compliance.allowed) {
          console.log(`   Reason: ${complianceResponse.data.compliance.reason}`);
        }
        results.features.complianceCheck = true;
      }
    } catch (error) {
      console.log(`   ❌ Compliance check failed: ${error.response?.data?.error || error.message}`);
      results.features.complianceCheck = false;
    }
  }

  // Test 4.5: Token Encryption Verification
  if (testAccountId) {
    console.log('\n4.5 Token Encryption Verification...');
    try {
      const account = await InstagramAccount.findById(testAccountId);
      if (account && account.accessToken) {
        const isEncrypted = account.accessToken.includes(':');
        console.log(`   Token encrypted: ${isEncrypted ? '✅ Yes' : '❌ No'}`);
        results.features.tokenEncryption = isEncrypted;
      }
    } catch (error) {
      console.log(`   ❌ Token encryption check failed: ${error.message}`);
      results.features.tokenEncryption = false;
    }
  }

  // Test 4.6: Scheduler Queue
  console.log('\n4.6 Scheduler Queue Status...');
  try {
    const { contentQueue } = require('./src/workers/scheduler.worker');
    const waiting = await contentQueue.getWaitingCount();
    const active = await contentQueue.getActiveCount();
    const completed = await contentQueue.getCompletedCount();
    const failed = await contentQueue.getFailedCount();
    
    console.log(`   ✅ Queue status retrieved`);
    console.log(`   Waiting: ${waiting}`);
    console.log(`   Active: ${active}`);
    console.log(`   Completed: ${completed}`);
    console.log(`   Failed: ${failed}`);
    results.features.queueStatus = true;
  } catch (error) {
    console.log(`   ❌ Queue status failed: ${error.message}`);
    results.features.queueStatus = false;
  }
}

// ============================================================================
// PHASE 5: INTEGRATION TESTS
// ============================================================================

async function testIntegration() {
  console.log('\n\n🔗 PHASE 5: Integration Tests\n');

  if (!authToken || !testAccountId) {
    console.log('   ⚠️  Skipping integration tests');
    return;
  }

  // Test 5.1: Full Posting Flow
  console.log('5.1 Full Posting Flow Integration...');
  try {
    // Create post via API
    const postResponse = await axios.post(
      `${API_URL}/api/posts`,
      {
        accountId: testAccountId,
        type: 'post',
        caption: '🔗 Integration test post',
        imageUrl: 'https://via.placeholder.com/1080x1080?text=Integration',
        hashtags: ['#integration'],
        postImmediately: false,
        scheduledFor: new Date(Date.now() + 5 * 60 * 1000).toISOString() // 5 min
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    if (postResponse.data.success) {
      const postId = postResponse.data.content.id;
      
      // Verify post exists
      const getResponse = await axios.get(
        `${API_URL}/api/posts/${postId}`,
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      if (getResponse.data.success) {
        console.log('   ✅ Full posting flow works');
        console.log(`   Post created and retrieved: ${postId}`);
        results.integration.postingFlow = true;
      }
    }
  } catch (error) {
    console.log(`   ❌ Integration test failed: ${error.response?.data?.error || error.message}`);
    results.integration.postingFlow = false;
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

    if (testUserId) {
      await Content.deleteMany({ userId: testUserId });
      await InstagramAccount.deleteMany({ userId: testUserId });
      await User.deleteMany({ _id: testUserId });
      console.log('   ✅ Test data cleaned up');
    }
  } catch (error) {
    console.log(`   ⚠️  Cleanup warning: ${error.message}`);
  }

  // Stop server
  if (serverProcess) {
    console.log('   Stopping server...');
    serverProcess.kill();
    await sleep(1000);
    console.log('   ✅ Server stopped');
  }

  // Close database
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
  }
}

// ============================================================================
// MAIN TEST RUNNER
// ============================================================================

async function runFullTest() {
  try {
    await testInfrastructure();
    await startServer();
    await testAPIEndpoints();
    await testFeatures();
    await testIntegration();

    // Final Summary
    console.log('\n\n' + '='.repeat(70));
    console.log('📊 FULL END-TO-END TEST SUMMARY');
    console.log('='.repeat(70));

    const printSection = (title, section) => {
      console.log(`\n${title}:`);
      Object.entries(section).forEach(([key, value]) => {
        const status = value === true ? '✅' : value === false ? '❌' : '⚠️';
        console.log(`   ${key.padEnd(25)}: ${status}`);
      });
    };

    printSection('📦 Infrastructure', results.infrastructure);
    printSection('🖥️  Server', results.server);
    printSection('🌐 API Endpoints', results.api);
    printSection('✨ Features', results.features);
    printSection('🔗 Integration', results.integration);

    // Overall Status
    const allInfra = Object.values(results.infrastructure).every(v => v === true);
    const allServer = Object.values(results.server).every(v => v === true);
    const allAPI = Object.values(results.api).every(v => v === true);
    const allFeatures = Object.keys(results.features).length === 0 || 
                       Object.values(results.features).every(v => v === true);
    const allIntegration = Object.keys(results.integration).length === 0 ||
                          Object.values(results.integration).every(v => v === true);

    console.log('\n' + '='.repeat(70));
    if (allInfra && allServer && allAPI && allFeatures && allIntegration) {
      console.log('🎉 ALL TESTS PASSED! Instagram Agent is fully functional!');
      console.log('='.repeat(70));
      process.exit(0);
    } else {
      console.log('⚠️  SOME TESTS FAILED - See details above');
      console.log('='.repeat(70));
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ Test suite error:', error);
    await cleanup();
    process.exit(1);
  } finally {
    await cleanup();
  }
}

// Handle process termination
process.on('SIGINT', async () => {
  console.log('\n\n⚠️  Test interrupted, cleaning up...');
  await cleanup();
  process.exit(1);
});

process.on('SIGTERM', async () => {
  await cleanup();
  process.exit(1);
});

// Run tests
runFullTest();


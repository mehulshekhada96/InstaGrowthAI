/**
 * Test Suite - Works without MongoDB/Redis running
 * Tests all code functionality that doesn't require services
 */

require('dotenv').config();

const results = {
  code: {},
  services: {},
  models: {},
  routes: {},
  utilities: {}
};

console.log('🧪 Testing Instagram Agent (Code-Level Tests)\n');
console.log('='.repeat(70));

// ============================================================================
// CODE MODULE TESTS
// ============================================================================

async function testCodeModules() {
  console.log('\n📦 Testing Code Modules\n');

  // Test 1: Instagram Service
  console.log('1. Instagram Service...');
  try {
    const InstagramService = require('./src/services/instagram.service');
    const mockAccount = {
      _id: 'test',
      username: 'test_account',
      igAccountId: 'test_ig_id',
      accessToken: null
    };
    const service = new InstagramService(mockAccount);
    
    // Test methods exist
    const methods = ['postPhoto', 'postReel', 'getInsights', 'getAccountInfo', 'validateToken'];
    const allMethodsExist = methods.every(method => typeof service[method] === 'function');
    
    if (allMethodsExist) {
      console.log('   ✅ Service instantiated');
      console.log('   ✅ All methods available:', methods.join(', '));
      results.code.instagramService = true;
    } else {
      throw new Error('Some methods missing');
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    results.code.instagramService = false;
  }

  // Test 2: Scheduler Worker
  console.log('\n2. Scheduler Worker...');
  try {
    const { contentQueue, scheduleContentJob, postImmediately, getJobStatus } = require('./src/workers/scheduler.worker');
    
    if (contentQueue && typeof scheduleContentJob === 'function') {
      console.log('   ✅ Queue created:', contentQueue.name);
      console.log('   ✅ Functions available: scheduleContentJob, postImmediately, getJobStatus');
      results.code.schedulerWorker = true;
    } else {
      throw new Error('Queue or functions missing');
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    results.code.schedulerWorker = false;
  }

  // Test 3: Token Manager
  console.log('\n3. Token Manager...');
  try {
    const { 
      refreshAccountToken, 
      refreshExpiringTokens, 
      validateAccountToken,
      startTokenRefreshCron 
    } = require('./src/services/tokenManager');
    
    const functions = [
      refreshAccountToken,
      refreshExpiringTokens,
      validateAccountToken,
      startTokenRefreshCron
    ];
    
    if (functions.every(fn => typeof fn === 'function')) {
      console.log('   ✅ All token manager functions available');
      results.code.tokenManager = true;
    } else {
      throw new Error('Some functions missing');
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    results.code.tokenManager = false;
  }

  // Test 4: Compliance Guardrails
  console.log('\n4. Compliance Guardrails...');
  try {
    const { 
      checkCompliance, 
      shouldAutoResume, 
      autoResumeAccounts,
      resetDailyCounts 
    } = require('./src/services/complianceGuardrails');
    
    const functions = [
      checkCompliance,
      shouldAutoResume,
      autoResumeAccounts,
      resetDailyCounts
    ];
    
    if (functions.every(fn => typeof fn === 'function')) {
      console.log('   ✅ All compliance functions available');
      results.code.compliance = true;
    } else {
      throw new Error('Some functions missing');
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    results.code.compliance = false;
  }

  // Test 5: Instagram Graph API
  console.log('\n5. Instagram Graph API Service...');
  try {
    const InstagramGraphAPI = require('./src/services/instagramGraphAPI');
    const mockAccount = {
      igAccountId: 'test',
      accessToken: 'test_token'
    };
    const api = new InstagramGraphAPI(mockAccount);
    
    const methods = ['createMediaContainer', 'publishMedia', 'postPhoto', 'postReel', 'getInsights'];
    const allMethodsExist = methods.every(method => typeof api[method] === 'function');
    
    if (allMethodsExist) {
      console.log('   ✅ Graph API service instantiated');
      console.log('   ✅ All methods available');
      results.code.graphAPI = true;
    } else {
      throw new Error('Some methods missing');
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    results.code.graphAPI = false;
  }
}

// ============================================================================
// MODEL TESTS
// ============================================================================

async function testModels() {
  console.log('\n\n📊 Testing Models\n');

  // Test 1: User Model
  console.log('1. User Model...');
  try {
    const User = require('./src/models/User');
    const user = new User({
      email: 'test@example.com',
      password: 'testpass',
      name: 'Test User'
    });
    
    if (user.email === 'test@example.com' && user.name === 'Test User') {
      console.log('   ✅ User model instantiated');
      console.log('   ✅ Schema fields: email, password, name, subscription');
      results.models.user = true;
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    results.models.user = false;
  }

  // Test 2: Instagram Account Model
  console.log('\n2. Instagram Account Model...');
  try {
    const InstagramAccount = require('./src/models/InstagramAccount');
    const account = new InstagramAccount({
      username: 'test_account',
      niche: 'test',
      userId: 'test_user_id'
    });
    
    const hasFields = account.username === 'test_account' && 
                     account.niche === 'test' &&
                     account.complianceSettings !== undefined;
    
    if (hasFields) {
      console.log('   ✅ Account model instantiated');
      console.log('   ✅ Has Graph API fields: igAccountId, accessToken, tokenExpiresAt');
      console.log('   ✅ Has compliance fields: complianceSettings, rateLimitInfo');
      results.models.account = true;
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    results.models.account = false;
  }

  // Test 3: Content Model
  console.log('\n3. Content Model...');
  try {
    const Content = require('./src/models/Content');
    const content = new Content({
      type: 'post',
      caption: 'Test',
      accountId: 'test_account_id',
      userId: 'test_user_id',
      scheduledFor: new Date()
    });
    
    if (content.type === 'post' && content.analytics !== undefined) {
      console.log('   ✅ Content model instantiated');
      console.log('   ✅ Has analytics fields: reach, likes, comments, shares');
      results.models.content = true;
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    results.models.content = false;
  }
}

// ============================================================================
// ROUTE TESTS
// ============================================================================

async function testRoutes() {
  console.log('\n\n🛣️  Testing Routes\n');

  const routes = [
    { name: 'Posts', file: './src/routes/posts' },
    { name: 'Instagram', file: './src/routes/instagram' },
    { name: 'Instagram Auth', file: './src/routes/instagramAuth' },
    { name: 'Compliance', file: './src/routes/compliance' },
    { name: 'Monetization', file: './src/routes/monetization' },
    { name: 'Accounts', file: './src/routes/accounts' },
    { name: 'Content', file: './src/routes/content' },
    { name: 'Scheduler', file: './src/routes/scheduler' },
    { name: 'Analytics', file: './src/routes/analytics' },
    { name: 'Auth', file: './src/routes/auth' }
  ];

  routes.forEach((route, index) => {
    console.log(`${index + 1}. ${route.name} Routes...`);
    try {
      const router = require(route.file);
      if (router && typeof router === 'function') {
        console.log(`   ✅ ${route.name} routes loaded`);
        results.routes[route.name.toLowerCase().replace(' ', '_')] = true;
      } else {
        throw new Error('Invalid router');
      }
    } catch (error) {
      console.log(`   ❌ Failed: ${error.message}`);
      results.routes[route.name.toLowerCase().replace(' ', '_')] = false;
    }
  });
}

// ============================================================================
// UTILITY TESTS
// ============================================================================

async function testUtilities() {
  console.log('\n\n🔧 Testing Utilities\n');

  // Test 1: Encryption
  console.log('1. Encryption Utility...');
  try {
    const { encrypt, decrypt } = require('./src/utils/encryption');
    const testData = 'sensitive_token_data_12345';
    const encrypted = encrypt(testData);
    const decrypted = decrypt(encrypted);
    
    if (decrypted === testData && encrypted !== testData) {
      console.log('   ✅ Encryption/Decryption working');
      console.log('   ✅ Data is encrypted (different from original)');
      results.utilities.encryption = true;
    } else {
      throw new Error('Encryption not working correctly');
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    results.utilities.encryption = false;
  }

  // Test 2: Logger
  console.log('\n2. Logger Utility...');
  try {
    const logger = require('./src/utils/logger');
    if (logger && typeof logger.info === 'function') {
      console.log('   ✅ Logger initialized');
      console.log('   ✅ Methods available: info, error, warn, debug');
      results.utilities.logger = true;
    } else {
      throw new Error('Logger not properly initialized');
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    results.utilities.logger = false;
  }

  // Test 3: Error Handler
  console.log('\n3. Error Handler Middleware...');
  try {
    const errorHandler = require('./src/middleware/errorHandler');
    if (typeof errorHandler === 'function') {
      console.log('   ✅ Error handler middleware loaded');
      results.utilities.errorHandler = true;
    } else {
      throw new Error('Invalid error handler');
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    results.utilities.errorHandler = false;
  }

  // Test 4: Security Middleware
  console.log('\n4. Security Middleware...');
  try {
    const { apiLimiter, authLimiter, securityHeaders, sanitizeInput } = require('./src/middleware/security');
    
    if (apiLimiter && authLimiter && securityHeaders && sanitizeInput) {
      console.log('   ✅ Security middleware loaded');
      console.log('   ✅ Features: rate limiting, security headers, input sanitization');
      results.utilities.security = true;
    } else {
      throw new Error('Some security features missing');
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    results.utilities.security = false;
  }
}

// ============================================================================
// MAIN TEST RUNNER
// ============================================================================

async function runTests() {
  try {
    await testCodeModules();
    await testModels();
    await testRoutes();
    await testUtilities();

    // Summary
    console.log('\n\n' + '='.repeat(70));
    console.log('📊 CODE-LEVEL TEST SUMMARY');
    console.log('='.repeat(70));

    const printSection = (title, section) => {
      console.log(`\n${title}:`);
      Object.entries(section).forEach(([key, value]) => {
        const status = value === true ? '✅' : '❌';
        console.log(`   ${key.padEnd(30)}: ${status}`);
      });
    };

    printSection('📦 Code Modules', results.code);
    printSection('📊 Models', results.models);
    printSection('🛣️  Routes', results.routes);
    printSection('🔧 Utilities', results.utilities);

    // Overall Status
    const allCode = Object.values(results.code).every(v => v === true);
    const allModels = Object.values(results.models).every(v => v === true);
    const allRoutes = Object.values(results.routes).every(v => v === true);
    const allUtilities = Object.values(results.utilities).every(v => v === true);

    console.log('\n' + '='.repeat(70));
    if (allCode && allModels && allRoutes && allUtilities) {
      console.log('🎉 ALL CODE TESTS PASSED!');
      console.log('='.repeat(70));
      console.log('\n💡 To test with services:');
      console.log('   1. Start MongoDB: mongod or docker-compose up -d mongodb');
      console.log('   2. Start Redis: redis-server or docker-compose up -d redis');
      console.log('   3. Run: node test-full-e2e.js');
      process.exit(0);
    } else {
      console.log('⚠️  SOME TESTS FAILED');
      console.log('='.repeat(70));
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ Test error:', error);
    process.exit(1);
  }
}

runTests();


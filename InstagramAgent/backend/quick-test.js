/**
 * Quick Test - Test specific functionality
 * Usage: node quick-test.js [test-name]
 */

require('dotenv').config();

const tests = {
  // Test server startup
  server: async () => {
    console.log('🧪 Testing Server Startup...\n');
    try {
      const app = require('./src/server');
      console.log('✅ Server module loaded successfully');
      console.log('💡 Start server with: npm run dev');
      return true;
    } catch (error) {
      console.log('❌ Server startup failed:', error.message);
      return false;
    }
  },

  // Test Instagram service
  instagram: async () => {
    console.log('🧪 Testing Instagram Service...\n');
    try {
      const InstagramService = require('./src/services/instagram.service');
      console.log('✅ Instagram service loaded');
      
      // Test with mock account
      const mockAccount = {
        _id: 'test',
        username: 'test',
        igAccountId: 'test',
        accessToken: null
      };
      
      const service = new InstagramService(mockAccount);
      console.log('✅ Instagram service instantiated');
      return true;
    } catch (error) {
      console.log('❌ Instagram service test failed:', error.message);
      return false;
    }
  },

  // Test scheduler worker
  scheduler: async () => {
    console.log('🧪 Testing Scheduler Worker...\n');
    try {
      const { contentQueue, scheduleContentJob } = require('./src/workers/scheduler.worker');
      console.log('✅ Scheduler worker loaded');
      console.log('✅ Queue created:', contentQueue.name);
      return true;
    } catch (error) {
      console.log('❌ Scheduler worker test failed:', error.message);
      return false;
    }
  },

  // Test token manager
  tokens: async () => {
    console.log('🧪 Testing Token Manager...\n');
    try {
      const { refreshExpiringTokens, validateAccountToken } = require('./src/services/tokenManager');
      console.log('✅ Token manager loaded');
      console.log('✅ Functions available: refreshExpiringTokens, validateAccountToken');
      return true;
    } catch (error) {
      console.log('❌ Token manager test failed:', error.message);
      return false;
    }
  },

  // Test API routes
  routes: async () => {
    console.log('🧪 Testing API Routes...\n');
    try {
      const express = require('express');
      const app = express();
      
      const routes = [
        './src/routes/posts',
        './src/routes/instagram',
        './src/routes/instagramAuth'
      ];
      
      let allLoaded = true;
      routes.forEach(route => {
        try {
          require(route);
          console.log(`✅ ${route} loaded`);
        } catch (error) {
          console.log(`❌ ${route} failed:`, error.message);
          allLoaded = false;
        }
      });
      
      return allLoaded;
    } catch (error) {
      console.log('❌ Routes test failed:', error.message);
      return false;
    }
  },

  // Test all
  all: async () => {
    console.log('🧪 Running All Tests...\n');
    const results = {};
    
    for (const [name, test] of Object.entries(tests)) {
      if (name === 'all') continue;
      results[name] = await test();
      console.log('');
    }
    
    console.log('📊 Test Results:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    Object.entries(results).forEach(([name, passed]) => {
      console.log(`${name.padEnd(15)}: ${passed ? '✅' : '❌'}`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    const allPassed = Object.values(results).every(r => r === true);
    return allPassed;
  }
};

// Run test
const testName = process.argv[2] || 'all';
const test = tests[testName];

if (!test) {
  console.log(`❌ Unknown test: ${testName}`);
  console.log('Available tests:', Object.keys(tests).join(', '));
  process.exit(1);
}

test().then(passed => {
  process.exit(passed ? 0 : 1);
}).catch(error => {
  console.error('Test error:', error);
  process.exit(1);
});


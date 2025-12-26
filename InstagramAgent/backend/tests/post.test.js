/**
 * Test Cases for Instagram Posting
 * 
 * Test Cases:
 * 1. Immediate post
 * 2. Scheduled post
 * 3. Failure handling
 */

const axios = require('axios');
const mongoose = require('mongoose');
const Content = require('../src/models/Content');
const InstagramAccount = require('../src/models/InstagramAccount');
const User = require('../src/models/User');
const { postImmediately, scheduleContentJob } = require('../src/workers/scheduler.worker');

const API_URL = process.env.API_URL || 'http://localhost:3001';
let authToken;
let testUserId;
let testAccountId;

/**
 * Setup: Create test user and account
 */
async function setup() {
  // Connect to test database
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/instagrowth_test');

  // Create test user
  const user = new User({
    email: 'test@example.com',
    password: 'testpassword123',
    name: 'Test User'
  });
  await user.save();
  testUserId = user._id;

  // Login to get token
  const loginResponse = await axios.post(`${API_URL}/api/auth/login`, {
    email: 'test@example.com',
    password: 'testpassword123'
  });
  authToken = loginResponse.data.token;

  // Create test Instagram account
  const account = new InstagramAccount({
    userId: testUserId,
    username: 'test_account',
    niche: 'test',
    igAccountId: 'test_ig_id',
    accessToken: 'test_token', // Would be encrypted in real scenario
    tokenExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
    tokenType: 'long_lived',
    isActive: true
  });
  await account.save();
  testAccountId = account._id;
}

/**
 * Cleanup: Remove test data
 */
async function cleanup() {
  await Content.deleteMany({ userId: testUserId });
  await InstagramAccount.deleteMany({ userId: testUserId });
  await User.deleteMany({ _id: testUserId });
  await mongoose.connection.close();
}

/**
 * Test Case 1: Immediate Post
 */
async function testImmediatePost() {
  console.log('\n=== Test Case 1: Immediate Post ===');
  
  try {
    const response = await axios.post(
      `${API_URL}/api/posts`,
      {
        accountId: testAccountId.toString(),
        type: 'post',
        caption: 'Test immediate post',
        imageUrl: 'https://example.com/image.jpg',
        hashtags: ['#test'],
        postImmediately: true
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    console.log('✅ Immediate post created:', response.data);
    
    // Check content was created
    const content = await Content.findById(response.data.content.id);
    if (!content) {
      throw new Error('Content not found');
    }
    
    if (content.status !== 'scheduled') {
      throw new Error(`Expected status 'scheduled', got '${content.status}'`);
    }

    console.log('✅ Content status correct');
    return true;
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Test Case 2: Scheduled Post
 */
async function testScheduledPost() {
  console.log('\n=== Test Case 2: Scheduled Post ===');
  
  try {
    const scheduledFor = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now
    
    const response = await axios.post(
      `${API_URL}/api/posts`,
      {
        accountId: testAccountId.toString(),
        type: 'post',
        caption: 'Test scheduled post',
        imageUrl: 'https://example.com/image.jpg',
        hashtags: ['#test'],
        scheduledFor: scheduledFor.toISOString()
      },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );

    console.log('✅ Scheduled post created:', response.data);
    
    // Check content was created
    const content = await Content.findById(response.data.content.id);
    if (!content) {
      throw new Error('Content not found');
    }
    
    if (content.status !== 'scheduled') {
      throw new Error(`Expected status 'scheduled', got '${content.status}'`);
    }

    if (content.scheduledFor.getTime() !== scheduledFor.getTime()) {
      throw new Error('Scheduled time mismatch');
    }

    console.log('✅ Content scheduled correctly');
    return true;
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Test Case 3: Failure Handling
 */
async function testFailureHandling() {
  console.log('\n=== Test Case 3: Failure Handling ===');
  
  try {
    // Create content with invalid account
    const invalidAccountId = new mongoose.Types.ObjectId();
    
    try {
      await axios.post(
        `${API_URL}/api/posts`,
        {
          accountId: invalidAccountId.toString(),
          type: 'post',
          caption: 'Test failure',
          imageUrl: 'https://example.com/image.jpg'
        },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );
      
      throw new Error('Should have failed with invalid account');
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('✅ Correctly rejected invalid account');
      } else {
        throw error;
      }
    }

    // Test with paused account
    const account = await InstagramAccount.findById(testAccountId);
    account.isPaused = true;
    account.pauseReason = 'Test pause';
    await account.save();

    try {
      await axios.post(
        `${API_URL}/api/posts`,
        {
          accountId: testAccountId.toString(),
          type: 'post',
          caption: 'Test failure',
          imageUrl: 'https://example.com/image.jpg'
        },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );
      
      throw new Error('Should have failed with paused account');
    } catch (error) {
      if (error.response?.status === 400) {
        console.log('✅ Correctly rejected paused account');
      } else {
        throw error;
      }
    }

    // Restore account
    account.isPaused = false;
    await account.save();

    return true;
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Run all tests
 */
async function runTests() {
  console.log('Starting Instagram Posting Tests...\n');
  
  try {
    await setup();
    
    const results = {
      immediatePost: await testImmediatePost(),
      scheduledPost: await testScheduledPost(),
      failureHandling: await testFailureHandling()
    };

    console.log('\n=== Test Results ===');
    console.log('Immediate Post:', results.immediatePost ? '✅ PASS' : '❌ FAIL');
    console.log('Scheduled Post:', results.scheduledPost ? '✅ PASS' : '❌ FAIL');
    console.log('Failure Handling:', results.failureHandling ? '✅ PASS' : '❌ FAIL');
    
    const allPassed = Object.values(results).every(r => r === true);
    console.log('\nOverall:', allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED');
    
    await cleanup();
    process.exit(allPassed ? 0 : 1);
  } catch (error) {
    console.error('Test suite error:', error);
    await cleanup();
    process.exit(1);
  }
}

// Run tests if executed directly
if (require.main === module) {
  runTests();
}

module.exports = { runTests, testImmediatePost, testScheduledPost, testFailureHandling };


#!/usr/bin/env node

/**
 * Test Script for "Post Now" Functionality
 * 
 * This script helps you test posting content immediately to Instagram
 * 
 * Usage:
 *   node test-post-now.js
 * 
 * You'll need:
 * 1. A registered user account
 * 2. An Instagram account connected via OAuth
 * 3. A valid image URL (publicly accessible)
 */

const axios = require('axios');
const readline = require('readline');

const API_URL = 'http://localhost:3001';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function login() {
  console.log('\n🔐 Authentication Required\n');
  const email = await question('Enter your email: ');
  const password = await question('Enter your password: ');
  
  try {
    const response = await axios.post(`${API_URL}/api/auth/login`, {
      email,
      password
    });
    
    if (response.data.success && response.data.token) {
      console.log('✅ Login successful!\n');
      return response.data.token;
    } else {
      throw new Error('Login failed: Invalid response');
    }
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data?.error || error.message);
    process.exit(1);
  }
}

async function getAccounts(token) {
  try {
    const response = await axios.get(`${API_URL}/api/accounts`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (response.data.success && response.data.accounts) {
      return response.data.accounts;
    }
    return [];
  } catch (error) {
    console.error('❌ Failed to fetch accounts:', error.response?.data?.error || error.message);
    return [];
  }
}

async function postNow(token, accountId, postData) {
  try {
    const response = await axios.post(`${API_URL}/api/posts`, {
      accountId,
      type: postData.type || 'post',
      caption: postData.caption,
      imageUrl: postData.imageUrl,
      videoUrl: postData.videoUrl,
      hashtags: postData.hashtags || [],
      postImmediately: true  // This is the key parameter!
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || error.message);
  }
}

async function checkPostStatus(token, contentId) {
  try {
    const response = await axios.get(`${API_URL}/api/posts/${contentId}/status`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    return response.data;
  } catch (error) {
    return null;
  }
}

async function main() {
  console.log('🚀 Instagram "Post Now" Test Script\n');
  console.log('=' .repeat(50));
  
  // Step 1: Login
  const token = await login();
  
  // Step 2: Get accounts
  console.log('📋 Fetching your Instagram accounts...\n');
  const accounts = await getAccounts(token);
  
  if (accounts.length === 0) {
    console.log('❌ No Instagram accounts found!');
    console.log('   Please connect an Instagram account first via the dashboard.');
    console.log('   Visit: http://localhost:3000/dashboard/accounts\n');
    process.exit(1);
  }
  
  console.log('Available accounts:');
  accounts.forEach((acc, index) => {
    console.log(`  ${index + 1}. ${acc.username} (${acc.niche || 'No niche'}) - ${acc.isActive ? '✅ Active' : '❌ Inactive'}`);
    if (acc.isPaused) {
      console.log(`     ⚠️  Paused: ${acc.pauseReason || 'Unknown reason'}`);
    }
  });
  console.log();
  
  // Step 3: Select account
  const accountIndex = parseInt(await question('Select account number: ')) - 1;
  if (accountIndex < 0 || accountIndex >= accounts.length) {
    console.log('❌ Invalid account selection');
    process.exit(1);
  }
  
  const selectedAccount = accounts[accountIndex];
  
  if (!selectedAccount.isActive || selectedAccount.isPaused) {
    console.log(`❌ Account is ${selectedAccount.isPaused ? 'paused' : 'inactive'}`);
    console.log('   Please activate the account first in the dashboard.');
    process.exit(1);
  }
  
  // Step 4: Get post details
  console.log('\n📝 Post Details\n');
  const postType = await question('Post type (post/reel) [post]: ') || 'post';
  
  let imageUrl, videoUrl;
  if (postType === 'reel') {
    videoUrl = await question('Video URL (publicly accessible): ');
    if (!videoUrl) {
      console.log('❌ Video URL is required for reels');
      process.exit(1);
    }
  } else {
    imageUrl = await question('Image URL (publicly accessible): ');
    if (!imageUrl) {
      console.log('❌ Image URL is required for posts');
      process.exit(1);
    }
  }
  
  const caption = await question('Caption: ') || '';
  const hashtagsInput = await question('Hashtags (comma-separated): ') || '';
  const hashtags = hashtagsInput.split(',').map(tag => tag.trim()).filter(tag => tag);
  
  // Step 5: Post immediately
  console.log('\n🚀 Posting now...\n');
  
  try {
    const result = await postNow(token, selectedAccount._id, {
      type: postType,
      caption,
      imageUrl,
      videoUrl,
      hashtags
    });
    
    if (result.success) {
      console.log('✅ Post queued successfully!');
      console.log(`   Content ID: ${result.content.id}`);
      console.log(`   Status: ${result.content.status}`);
      console.log(`   Job ID: ${result.jobId}`);
      console.log('\n⏳ The post is being processed...');
      console.log('   Check the status with:');
      console.log(`   curl -H "Authorization: Bearer ${token.substring(0, 20)}..." ${API_URL}/api/posts/${result.content.id}/status\n`);
      
      // Poll for status updates
      console.log('Polling for status updates (Ctrl+C to stop)...\n');
      let attempts = 0;
      const maxAttempts = 30; // 30 seconds
      
      const statusInterval = setInterval(async () => {
        attempts++;
        const status = await checkPostStatus(token, result.content.id);
        
        if (status && status.success) {
          console.log(`\rStatus: ${status.status}${status.postedAt ? ` | Posted at: ${status.postedAt}` : ''}${' '.repeat(20)}`);
          
          if (status.status === 'posted') {
            console.log('\n✅ Post published successfully!');
            if (status.analytics && status.analytics.instagramPostId) {
              console.log(`   Instagram Post ID: ${status.analytics.instagramPostId}`);
            }
            clearInterval(statusInterval);
            rl.close();
            process.exit(0);
          } else if (status.status === 'failed') {
            console.log('\n❌ Post failed. Check backend logs for details.');
            clearInterval(statusInterval);
            rl.close();
            process.exit(1);
          }
        }
        
        if (attempts >= maxAttempts) {
          console.log('\n⏱️  Timeout waiting for status update');
          console.log('   Check the dashboard or backend logs for more information.');
          clearInterval(statusInterval);
          rl.close();
          process.exit(0);
        }
      }, 1000);
      
    } else {
      console.log('❌ Failed to queue post:', result.error || 'Unknown error');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Error posting:', error.message);
    console.log('\nCommon issues:');
    console.log('  - Account not properly connected (check OAuth)');
    console.log('  - Invalid image/video URL (must be publicly accessible)');
    console.log('  - Account rate limits reached');
    console.log('  - Instagram API permissions missing');
    process.exit(1);
  }
}

// Run the script
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});


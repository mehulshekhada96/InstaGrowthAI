#!/usr/bin/env node

/**
 * Test script for posting Instagram Reels
 * 
 * Usage: node test-reel.js
 */

const readline = require('readline');
const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:3001';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function login() {
  const email = await question('Email: ');
  const password = await question('Password: ');
  
  try {
    const response = await axios.post(`${API_URL}/api/auth/login`, {
      email,
      password
    });
    
    if (response.data.success) {
      return response.data.token;
    } else {
      throw new Error(response.data.error || 'Login failed');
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
    
    if (response.data.success) {
      return response.data.accounts;
    } else {
      throw new Error('Failed to fetch accounts');
    }
  } catch (error) {
    console.error('❌ Failed to fetch accounts:', error.response?.data?.error || error.message);
    process.exit(1);
  }
}

async function postReel(token, accountId, reelData) {
  try {
    const response = await axios.post(
      `${API_URL}/api/posts`,
      {
        accountId,
        type: 'reel',
        videoUrl: reelData.videoUrl,
        caption: reelData.caption,
        hashtags: reelData.hashtags || [],
        postImmediately: true
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || error.message);
  }
}

async function getPostStatus(token, contentId) {
  try {
    const response = await axios.get(`${API_URL}/api/posts/${contentId}/status`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    return response.data;
  } catch (error) {
    return { success: false, error: error.response?.data?.error || error.message };
  }
}

async function pollStatus(token, contentId, maxAttempts = 60) {
  console.log('\n⏳ Polling for post status...\n');
  
  for (let i = 0; i < maxAttempts; i++) {
    const status = await getPostStatus(token, contentId);
    
    if (status.success) {
      const postStatus = status.post;
      
      if (postStatus.status === 'posted') {
        console.log('✅ Reel posted successfully!');
        console.log(`   Post ID: ${postStatus.analytics?.instagramPostId || 'N/A'}`);
        console.log(`   Posted at: ${postStatus.postedAt || 'N/A'}`);
        return true;
      } else if (postStatus.status === 'failed') {
        console.log('❌ Reel posting failed');
        console.log(`   Error: ${postStatus.error || 'Unknown error'}`);
        return false;
      } else {
        process.stdout.write(`\r   Status: ${postStatus.status}... (${i + 1}/${maxAttempts})`);
      }
    }
    
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
  }
  
  console.log('\n⏱️  Timeout waiting for post status');
  return false;
}

async function main() {
  console.log('🎬 Instagram Reel Test Script\n');
  console.log('This script will help you test posting a reel to Instagram.\n');
  console.log('📋 Requirements:');
  console.log('   - Video URL must be publicly accessible');
  console.log('   - Video should be in MP4 format');
  console.log('   - Video should be between 3-90 seconds');
  console.log('   - Video should be in portrait orientation (9:16 aspect ratio)\n');
  
  // Step 1: Login
  console.log('Step 1: Login');
  console.log('─'.repeat(50));
  const token = await login();
  console.log('✅ Logged in successfully\n');
  
  // Step 2: Select account
  console.log('Step 2: Select Account');
  console.log('─'.repeat(50));
  const accounts = await getAccounts(token);
  
  if (accounts.length === 0) {
    console.log('❌ No Instagram accounts found. Please connect an account first.');
    process.exit(1);
  }
  
  console.log('\nAvailable accounts:');
  accounts.forEach((acc, index) => {
    console.log(`   ${index + 1}. @${acc.username} ${acc.isPaused ? '(PAUSED)' : ''}`);
  });
  
  const accountIndex = parseInt(await question('\nSelect account (number): ')) - 1;
  if (accountIndex < 0 || accountIndex >= accounts.length) {
    console.log('❌ Invalid account selection');
    process.exit(1);
  }
  
  const selectedAccount = accounts[accountIndex];
  if (selectedAccount.isPaused) {
    console.log('⚠️  Warning: Account is paused. Posting may fail.');
  }
  
  console.log(`✅ Selected: @${selectedAccount.username}\n`);
  
  // Step 3: Get reel details
  console.log('Step 3: Reel Details');
  console.log('─'.repeat(50));
  
  const videoUrl = await question('Video URL (publicly accessible MP4): ');
  if (!videoUrl) {
    console.log('❌ Video URL is required');
    process.exit(1);
  }
  
  // Validate URL format
  try {
    new URL(videoUrl);
  } catch (e) {
    console.log('❌ Invalid URL format');
    process.exit(1);
  }
  
  const caption = await question('Caption: ') || '';
  const hashtagsInput = await question('Hashtags (comma-separated): ') || '';
  const hashtags = hashtagsInput.split(',').map(tag => tag.trim()).filter(tag => tag);
  
  // Step 4: Post reel
  console.log('\n🚀 Posting reel...\n');
  
  try {
    const result = await postReel(token, selectedAccount._id, {
      videoUrl,
      caption,
      hashtags
    });
    
    if (result.success) {
      console.log('✅ Reel queued successfully!');
      console.log(`   Content ID: ${result.content.id}`);
      console.log(`   Status: ${result.content.status}\n`);
      
      // Poll for status
      await pollStatus(token, result.content.id);
    } else {
      console.log('❌ Failed to queue reel:', result.error);
    }
  } catch (error) {
    console.error('❌ Error posting reel:', error.message);
  }
  
  rl.close();
}

// Run the script
main().catch(error => {
  console.error('❌ Unexpected error:', error);
  rl.close();
  process.exit(1);
});


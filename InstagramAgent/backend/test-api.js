/**
 * API Test Script
 * Tests API endpoints (requires server to be running)
 */

const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:3001';

async function testAPI() {
  console.log('🧪 Testing InstaGrowth API Endpoints...\n');
  console.log(`API URL: ${API_URL}\n`);

  const results = {};

  // Test 1: Health Check
  console.log('1️⃣  Testing Health Endpoint...');
  try {
    const response = await axios.get(`${API_URL}/health`, { timeout: 5000 });
    console.log('   ✅ Health check passed');
    console.log('   Response:', JSON.stringify(response.data, null, 2));
    results.health = true;
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('   ❌ Server not running');
      console.log('   💡 Start server with: npm run dev');
    } else {
      console.log('   ❌ Health check failed:', error.message);
    }
    results.health = false;
  }
  console.log('');

  // Test 2: Auth Endpoints (if server is running)
  if (results.health) {
    console.log('2️⃣  Testing Auth Endpoints...');
    
    // Test register
    try {
      const testEmail = `test${Date.now()}@example.com`;
      const registerResponse = await axios.post(`${API_URL}/api/auth/register`, {
        email: testEmail,
        password: 'testpassword123',
        name: 'Test User'
      });
      
      if (registerResponse.data.success) {
        console.log('   ✅ Registration works');
        results.register = true;
        
        // Test login
        try {
          const loginResponse = await axios.post(`${API_URL}/api/auth/login`, {
            email: testEmail,
            password: 'testpassword123'
          });
          
          if (loginResponse.data.success && loginResponse.data.token) {
            console.log('   ✅ Login works');
            console.log('   Token received:', loginResponse.data.token.substring(0, 20) + '...');
            results.login = true;
            results.token = loginResponse.data.token;
          } else {
            console.log('   ❌ Login failed: Invalid response');
            results.login = false;
          }
        } catch (error) {
          console.log('   ❌ Login failed:', error.response?.data?.error || error.message);
          results.login = false;
        }
      } else {
        console.log('   ❌ Registration failed: Invalid response');
        results.register = false;
      }
    } catch (error) {
      console.log('   ❌ Registration failed:', error.response?.data?.error || error.message);
      results.register = false;
    }
    console.log('');
  }

  // Test 3: Protected Endpoints (if we have a token)
  if (results.token) {
    console.log('3️⃣  Testing Protected Endpoints...');
    
    // Test GET /api/posts
    try {
      const postsResponse = await axios.get(`${API_URL}/api/posts`, {
        headers: { Authorization: `Bearer ${results.token}` }
      });
      console.log('   ✅ GET /api/posts works');
      console.log('   Posts count:', postsResponse.data.posts?.length || 0);
      results.getPosts = true;
    } catch (error) {
      console.log('   ❌ GET /api/posts failed:', error.response?.data?.error || error.message);
      results.getPosts = false;
    }

    // Test GET /api/accounts
    try {
      const accountsResponse = await axios.get(`${API_URL}/api/accounts`, {
        headers: { Authorization: `Bearer ${results.token}` }
      });
      console.log('   ✅ GET /api/accounts works');
      console.log('   Accounts count:', accountsResponse.data.accounts?.length || 0);
      results.getAccounts = true;
    } catch (error) {
      console.log('   ❌ GET /api/accounts failed:', error.response?.data?.error || error.message);
      results.getAccounts = false;
    }
    console.log('');
  }

  // Summary
  console.log('📊 API Test Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  Object.entries(results).forEach(([name, passed]) => {
    if (name !== 'token') {
      console.log(`${name.padEnd(20)}: ${passed ? '✅' : '❌'}`);
    }
  });
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const allPassed = Object.values(results).filter((v, k) => k !== 'token').every(r => r === true);
  
  if (allPassed) {
    console.log('🎉 All API tests passed!');
  } else {
    console.log('⚠️  Some API tests failed.');
  }
}

testAPI().catch(error => {
  console.error('Test error:', error.message);
  process.exit(1);
});


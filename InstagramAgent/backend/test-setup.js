/**
 * Quick Setup Test Script
 * Tests basic functionality after environment setup
 */

require('dotenv').config();
const mongoose = require('mongoose');
const redis = require('redis');

async function testSetup() {
  console.log('🧪 Testing InstaGrowth Backend Setup...\n');
  
  const results = {
    env: false,
    database: false,
    redis: false,
    encryption: false
  };

  // Test 1: Environment Variables
  console.log('1️⃣  Testing Environment Variables...');
  const requiredEnvVars = [
    'MONGODB_URI',
    'REDIS_HOST',
    'JWT_SECRET'
  ];
  
  const optionalEnvVars = [
    'FACEBOOK_APP_ID',
    'FACEBOOK_APP_SECRET',
    'ENCRYPTION_KEY'
  ];

  let envOk = true;
  requiredEnvVars.forEach(varName => {
    if (!process.env[varName]) {
      console.log(`   ❌ Missing required: ${varName}`);
      envOk = false;
    } else {
      console.log(`   ✅ ${varName}: Set`);
    }
  });

  optionalEnvVars.forEach(varName => {
    if (process.env[varName]) {
      console.log(`   ✅ ${varName}: Set`);
    } else {
      console.log(`   ⚠️  ${varName}: Not set (optional)`);
    }
  });

  results.env = envOk;
  console.log('');

  // Test 2: Database Connection
  console.log('2️⃣  Testing MongoDB Connection...');
  try {
    if (!process.env.MONGODB_URI) {
      console.log('   ⚠️  MONGODB_URI not set, skipping');
    } else {
      await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000
      });
      console.log('   ✅ MongoDB connected successfully');
      results.database = true;
      await mongoose.connection.close();
    }
  } catch (error) {
    console.log(`   ❌ MongoDB connection failed: ${error.message}`);
    console.log('   💡 Make sure MongoDB is running: mongod or docker-compose up -d mongodb');
  }
  console.log('');

  // Test 3: Redis Connection
  console.log('3️⃣  Testing Redis Connection...');
  try {
    const redisHost = process.env.REDIS_HOST || 'localhost';
    const redisPort = process.env.REDIS_PORT || 6379;
    
    const redisClient = redis.createClient({
      socket: {
        host: redisHost,
        port: redisPort,
        connectTimeout: 5000
      }
    });

    redisClient.on('error', (err) => {
      throw err;
    });

    await redisClient.connect();
    await redisClient.ping();
    console.log('   ✅ Redis connected successfully');
    results.redis = true;
    await redisClient.quit();
  } catch (error) {
    console.log(`   ❌ Redis connection failed: ${error.message}`);
    console.log('   💡 Make sure Redis is running: redis-server or docker-compose up -d redis');
  }
  console.log('');

  // Test 4: Encryption
  console.log('4️⃣  Testing Encryption...');
  try {
    const { encrypt, decrypt } = require('./src/utils/encryption');
    const testData = 'test-token-12345';
    const encrypted = encrypt(testData);
    const decrypted = decrypt(encrypted);
    
    if (decrypted === testData) {
      console.log('   ✅ Encryption/Decryption working');
      results.encryption = true;
    } else {
      console.log('   ❌ Encryption test failed');
    }
  } catch (error) {
    console.log(`   ❌ Encryption error: ${error.message}`);
  }
  console.log('');

  // Summary
  console.log('📊 Test Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`Environment Variables: ${results.env ? '✅' : '❌'}`);
  console.log(`MongoDB Connection:    ${results.database ? '✅' : '❌'}`);
  console.log(`Redis Connection:       ${results.redis ? '✅' : '❌'}`);
  console.log(`Encryption:            ${results.encryption ? '✅' : '❌'}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const allPassed = Object.values(results).every(r => r === true);
  
  if (allPassed) {
    console.log('🎉 All tests passed! Your setup is ready.');
    console.log('\nNext steps:');
    console.log('  1. Start server: npm run dev');
    console.log('  2. Test API: curl http://localhost:3001/health');
  } else {
    console.log('⚠️  Some tests failed. Please fix the issues above.');
  }

  process.exit(allPassed ? 0 : 1);
}

testSetup().catch(error => {
  console.error('Test error:', error);
  process.exit(1);
});


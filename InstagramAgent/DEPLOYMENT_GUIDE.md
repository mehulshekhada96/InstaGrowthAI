# 🚀 Deployment Guide

## Overview
This guide covers deploying the Instagram Agent application to production.

## 📋 Pre-Deployment Checklist

### 1. Environment Variables
Ensure all required environment variables are set:

**Backend (.env):**
```bash
# Server
PORT=3001
NODE_ENV=production

# Database
MONGODB_URI=mongodb://your-production-mongodb-uri
REDIS_HOST=your-redis-host
REDIS_PORT=6379

# Security
JWT_SECRET=your-strong-secret-key
ENCRYPTION_KEY=your-32-byte-hex-encryption-key

# Facebook/Instagram API
FACEBOOK_APP_ID=your-app-id
FACEBOOK_APP_SECRET=your-app-secret
FACEBOOK_REDIRECT_URI=https://your-domain.com/api/instagram-auth/callback

# Frontend URL
FRONTEND_URL=https://your-domain.com

# Compliance (Production Settings)
MIN_DELAY_SECONDS=3600
MAX_DELAY_SECONDS=7200
ACTIONS_PER_HOUR=1
MAX_DAILY_ACTIONS=10
DEV_MODE=false
```

**Dashboard (.env.local):**
```bash
NEXT_PUBLIC_API_URL=https://api.your-domain.com
```

### 2. Database Setup
- ✅ MongoDB instance running
- ✅ Redis instance running
- ✅ Database backups configured
- ✅ Connection strings tested

### 3. Facebook App Configuration
- ✅ App in production mode (not development)
- ✅ Valid OAuth redirect URIs configured
- ✅ Required permissions approved
- ✅ App reviewed by Facebook (if needed)

### 4. Security
- ✅ Strong JWT secret
- ✅ Encryption key set
- ✅ HTTPS enabled
- ✅ CORS configured correctly
- ✅ Rate limiting enabled

## 🌐 Deployment Options

### Option 1: Vercel (Recommended for Dashboard)

**Dashboard Deployment:**
```bash
cd dashboard
npm run build
vercel --prod
```

**Environment Variables in Vercel:**
- `NEXT_PUBLIC_API_URL` - Your backend API URL

### Option 2: Railway

**Backend:**
1. Connect GitHub repo
2. Set root directory to `backend`
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add environment variables

**Dashboard:**
1. Create new service
2. Set root directory to `dashboard`
3. Set build command: `npm run build`
4. Set start command: `npm start`
5. Add environment variables

### Option 3: Render

**Backend:**
- Service Type: Web Service
- Build Command: `cd backend && npm install`
- Start Command: `cd backend && npm start`
- Environment: Node

**Dashboard:**
- Service Type: Web Service
- Build Command: `cd dashboard && npm install && npm run build`
- Start Command: `cd dashboard && npm start`
- Environment: Node

### Option 4: DigitalOcean App Platform

**Backend:**
- Runtime: Node.js
- Build Command: `cd backend && npm install`
- Run Command: `cd backend && npm start`
- Environment Variables: Add all from `.env`

**Dashboard:**
- Runtime: Node.js
- Build Command: `cd dashboard && npm install && npm run build`
- Run Command: `cd dashboard && npm start`
- Environment Variables: `NEXT_PUBLIC_API_URL`

### Option 5: AWS (EC2/ECS)

**Using Docker:**
```bash
# Build images
docker build -t instagram-agent-backend ./backend
docker build -t instagram-agent-dashboard ./dashboard

# Run with docker-compose
docker-compose up -d
```

## 📦 Build Commands

### Backend
```bash
cd backend
npm install --production
npm start
```

### Dashboard
```bash
cd dashboard
npm install
npm run build
npm start
```

## 🔧 Production Configuration

### 1. Update Backend Server
```javascript
// backend/src/server.js
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'production';
```

### 2. Update Dashboard API URL
```typescript
// dashboard/app/config.ts
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.your-domain.com';
```

### 3. Enable Production Mode
- Set `NODE_ENV=production`
- Set `DEV_MODE=false`
- Use production database
- Enable HTTPS

## 🗄️ Database Setup

### MongoDB Atlas (Recommended)
1. Create cluster
2. Whitelist deployment IPs
3. Create database user
4. Get connection string
5. Update `MONGODB_URI`

### Redis Cloud (Recommended)
1. Create account
2. Create database
3. Get connection details
4. Update `REDIS_HOST` and `REDIS_PORT`

## 🔐 Security Checklist

- [ ] HTTPS enabled
- [ ] Strong JWT secret (32+ characters)
- [ ] Encryption key set (64 hex characters)
- [ ] CORS configured for production domain
- [ ] Rate limiting enabled
- [ ] Environment variables secured
- [ ] Database credentials secured
- [ ] API keys secured

## 📊 Monitoring

### Recommended Services
- **Logging**: Winston (already configured)
- **Error Tracking**: Sentry
- **Monitoring**: PM2, New Relic, or Datadog
- **Uptime**: UptimeRobot

### PM2 Setup (if using EC2)
```bash
npm install -g pm2
pm2 start backend/src/server.js --name instagram-backend
pm2 start scheduler/index.js --name instagram-scheduler
pm2 save
pm2 startup
```

## 🚦 Health Checks

### Backend Health Endpoint
```
GET /health
```

### Expected Response
```json
{
  "status": "ok",
  "database": "connected",
  "redis": "connected"
}
```

## 📝 Post-Deployment Steps

1. **Test OAuth Flow**
   - Connect Instagram account
   - Verify token exchange
   - Test posting

2. **Monitor Logs**
   - Check for errors
   - Verify database connections
   - Check Redis connectivity

3. **Test Features**
   - Create content
   - Schedule posts
   - Post immediately
   - View Instagram posts

4. **Set Up Monitoring**
   - Configure alerts
   - Set up log aggregation
   - Monitor API usage

## 🔄 CI/CD Setup

### GitHub Actions Example
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Production
        run: |
          # Your deployment commands
```

## 📞 Support

For deployment issues:
1. Check logs
2. Verify environment variables
3. Test database connections
4. Review error messages

## 🎯 Quick Deploy Commands

```bash
# 1. Commit changes
git add .
git commit -m "Ready for deployment"
git push origin main

# 2. Deploy backend (example: Railway)
railway up --service backend

# 3. Deploy dashboard (example: Vercel)
cd dashboard && vercel --prod

# 4. Verify deployment
curl https://api.your-domain.com/health
```


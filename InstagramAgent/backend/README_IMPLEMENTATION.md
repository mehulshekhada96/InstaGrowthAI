# Backend Implementation Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and fill in your values:
```env
FACEBOOK_APP_ID=your-app-id
FACEBOOK_APP_SECRET=your-app-secret
FACEBOOK_REDIRECT_URI=http://localhost:3001/api/instagram-auth/callback
ENCRYPTION_KEY=your-32-character-hex-key
MONGODB_URI=mongodb://localhost:27017/instagrowth
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. Start Services
```bash
# Start backend server
npm run dev

# In another terminal, start scheduler worker (optional, can run in same process)
npm run worker
```

## Architecture

### Service Layer
- **InstagramService** (`src/services/instagram.service.js`)
  - Unified service for all Instagram Graph API calls
  - Handles token decryption, retries, rate limits

### Workers
- **Scheduler Worker** (`src/workers/scheduler.worker.js`)
  - Processes content posting jobs from Bull queue
  - Handles retries, compliance checks, failure tracking

### Token Management
- **Token Manager** (`src/services/tokenManager.js`)
  - Encrypts/decrypts tokens
  - Automatic token refresh via cron jobs
  - Token validation

### API Routes
- `/api/posts` - Post management (create, list, get, delete)
- `/api/instagram` - Instagram account management
- `/api/instagram-auth` - OAuth flow
- `/api/compliance` - Compliance management

## Testing

Run test suite:
```bash
npm test
```

Test cases cover:
- Immediate post creation
- Scheduled post creation
- Failure handling (invalid account, paused account)

## Production Deployment

1. Set `NODE_ENV=production`
2. Configure all environment variables
3. Set up MongoDB replica set
4. Set up Redis cluster
5. Configure SSL/TLS
6. Set up monitoring and alerts
7. Run health checks: `GET /health`

## Key Features

✅ **Token Encryption**: All tokens encrypted at rest
✅ **Automatic Token Refresh**: Tokens refreshed before expiration
✅ **Compliance Guardrails**: Rate limits, auto-pause, cooldown
✅ **Retry Logic**: Exponential backoff for failed requests
✅ **Error Tracking**: Comprehensive error logging
✅ **Graceful Shutdown**: Proper cleanup on shutdown
✅ **Health Checks**: Detailed health endpoint


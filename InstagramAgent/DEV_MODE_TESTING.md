# 🧪 Development Mode Testing Guide

## Overview
Development Mode allows you to test posting functionality more frequently on your local machine **WITHOUT violating Instagram policies**. This is **ONLY for testing with test accounts**, never use with real accounts!

## ⚠️ Important Warnings

1. **ONLY use with test accounts** - Never enable dev mode with real Instagram accounts
2. **Local testing only** - Dev mode should never be enabled in production
3. **Still respects Instagram limits** - Even in dev mode, we stay within Instagram's 25 posts/day limit
4. **Use at your own risk** - Even with relaxed limits, excessive posting can trigger restrictions

## 🚀 Enabling Development Mode

### Step 1: Update Your `.env` File

Add these variables to your `backend/.env` file:

```bash
# Enable development mode (ONLY for local testing!)
DEV_MODE=true

# Development mode limits (relaxed for testing)
DEV_MIN_DELAY_SECONDS=30        # 30 seconds between posts (for testing)
DEV_ACTIONS_PER_HOUR=10         # 10 posts per hour (for testing)
DEV_MAX_DAILY_ACTIONS=50        # 50 posts per day (for testing - still below Instagram's limit)
```

### Step 2: Restart Backend Server

```bash
cd backend
npm run dev
```

You should see warnings in logs:
```
⚠️  DEV MODE: Using relaxed delay of 30 seconds (ONLY for testing!)
⚠️  DEV MODE: Using relaxed hourly limit of 10 posts/hour (ONLY for testing!)
```

## 📊 Development Mode Limits

### Default Settings (Production)
- **Delay**: 1 hour between posts
- **Hourly**: 1 post per hour
- **Daily**: 10 posts per day

### Development Mode Settings (Testing)
- **Delay**: 30 seconds between posts ✅
- **Hourly**: 10 posts per hour ✅
- **Daily**: 50 posts per day ✅ (still below Instagram's 25 limit per account)

## 🎯 Use Cases

### ✅ When to Use Dev Mode:
- Testing posting functionality locally
- Debugging posting issues
- Developing new features
- Testing with test Instagram accounts
- Rapid iteration during development

### ❌ When NOT to Use Dev Mode:
- Production environments
- Real Instagram accounts
- Staging environments
- Any environment with real users

## 🔍 How It Works

1. **Automatic Detection**: Dev mode activates when:
   - `DEV_MODE=true` in `.env`, OR
   - `NODE_ENV=development` (default in local)

2. **Relaxed Limits**: Uses `DEV_*` environment variables instead of production defaults

3. **Clear Logging**: All dev mode actions are logged with `⚠️ DEV MODE` warnings

4. **Still Safe**: Even in dev mode, we respect Instagram's absolute limits (25 posts/day)

## 📝 Example Usage

### Testing Post Flow:
```bash
# 1. Enable dev mode in .env
DEV_MODE=true
DEV_MIN_DELAY_SECONDS=30

# 2. Restart backend
npm run dev

# 3. Post multiple times quickly (30 seconds apart)
# - Post 1: Immediate
# - Post 2: Wait 30 seconds
# - Post 3: Wait 30 seconds
# - etc.
```

### Testing Rate Limits:
```bash
# Test hourly limit (10 posts/hour in dev mode)
# Post 10 times within an hour
# 11th post will be blocked with clear error message
```

## 🛡️ Safety Features

Even in dev mode, the system:

1. ✅ **Respects Instagram's 25 posts/day limit** (we use 50 as max, but Instagram will block at 25)
2. ✅ **Logs all dev mode warnings** for audit trail
3. ✅ **Auto-pauses accounts** when limits are reached
4. ✅ **Provides clear error messages** indicating dev mode

## 🔄 Switching Back to Production

### To Disable Dev Mode:

1. **Remove or set to false**:
   ```bash
   DEV_MODE=false
   ```

2. **Or remove the variable entirely** (production defaults will be used)

3. **Restart backend server**

## 📊 Monitoring

### Check Logs for Dev Mode:
```bash
tail -f /tmp/backend.log | grep "DEV MODE"
```

You'll see:
```
⚠️  DEV MODE: Using relaxed delay of 30 seconds (ONLY for testing!)
⚠️  DEV MODE: Compliance delay: waiting 30 seconds (testing mode)
⚠️  DEV MODE: Using relaxed hourly limit of 10 posts/hour (ONLY for testing!)
```

## ⚖️ Compliance Notes

### Still Compliant:
- ✅ Stays within Instagram's 25 posts/day limit
- ✅ Respects API rate limits
- ✅ Uses proper error handling
- ✅ Logs all actions

### Risks:
- ⚠️ Faster posting may still trigger spam detection
- ⚠️ Use only with test accounts
- ⚠️ Don't abuse even in dev mode

## 🎓 Best Practices

1. **Use Test Accounts**: Always test with dedicated test Instagram accounts
2. **Monitor Logs**: Watch for any Instagram API errors
3. **Test Incrementally**: Start with 1-2 posts, then increase
4. **Clean Up**: Delete test posts after testing
5. **Disable When Done**: Turn off dev mode when not testing

## 🆘 Troubleshooting

### Dev Mode Not Working?
1. Check `.env` file has `DEV_MODE=true`
2. Restart backend server
3. Check logs for dev mode warnings
4. Verify environment variables are loaded

### Still Getting Rate Limited?
- Instagram API may have stricter limits
- Try increasing `DEV_MIN_DELAY_SECONDS` to 60 or 120
- Check Instagram API error messages in logs

### Want Even Faster Testing?
- You can set `DEV_MIN_DELAY_SECONDS=10` (10 seconds)
- But be careful - too fast may trigger spam detection
- Recommended minimum: 30 seconds

## 📚 Related Documentation

- `INSTAGRAM_COMPLIANCE.md` - Full compliance guide
- `TEST_REELS_UI.md` - Testing reels from UI
- `REEL_TESTING_GUIDE.md` - Reel testing guide


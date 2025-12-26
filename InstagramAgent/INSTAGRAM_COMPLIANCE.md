# 🛡️ Instagram/Meta Compliance Guide

## Overview
This document outlines the compliance measures implemented to ensure we follow Instagram/Meta's Terms of Service and avoid account restrictions or blocks.

## ⚠️ Critical Limits

### Instagram Official Limits
- **Daily Posts/Reels**: Maximum **25 posts per 24-hour period**
- **Posting Frequency**: Recommended **1-3 posts per day** for regular accounts
- **Minimum Delay**: **1-2 hours** between posts (best practice)
- **API Rate Limits**: Instagram Graph API has rate limits that vary by endpoint

### Our Conservative Defaults
To stay well below Instagram's limits and avoid any risk:

- **Minimum Delay**: **1 hour** (3600 seconds) between posts
- **Maximum Delay**: **2 hours** (7200 seconds) 
- **Hourly Limit**: **1 post per hour** maximum
- **Daily Limit**: **10 posts per day** maximum (well below Instagram's 25 limit)

## 🔒 Compliance Features

### 1. Rate Limiting
- ✅ **Hourly limits**: Prevents posting more than 1 post per hour
- ✅ **Daily limits**: Prevents posting more than 10 posts per day
- ✅ **Auto-pause**: Accounts automatically pause when limits are reached
- ✅ **Auto-resume**: Accounts automatically resume after cooldown period

### 2. Human-like Delays
- ✅ **Minimum delays**: Enforces 1-hour minimum between posts
- ✅ **Random variation**: Adds 10-20% random delay to appear more natural
- ✅ **Compliance checks**: Validates delays before every post

### 3. Error Handling
- ✅ **API rate limit detection**: Detects Instagram API rate limit errors
- ✅ **Automatic retry**: Retries with exponential backoff
- ✅ **Account pausing**: Pauses accounts after 5 consecutive failures
- ✅ **Error logging**: Comprehensive logging for monitoring

### 4. Monitoring
- ✅ **Action tracking**: Tracks actions per hour and per day
- ✅ **Reset schedules**: Automatic daily reset at midnight
- ✅ **Compliance logs**: Logs all compliance checks and delays

## 📊 Current Settings

### Default Compliance Settings
```javascript
{
  minDelaySeconds: 3600,      // 1 hour minimum between posts
  maxDelaySeconds: 7200,       // 2 hours maximum delay
  actionsPerHour: 1,            // Max 1 post per hour
  maxDailyActions: 10           // Max 10 posts per day
}
```

### Why These Settings?

1. **1 Hour Minimum Delay**
   - Instagram's algorithm favors accounts with natural posting patterns
   - Prevents spam detection
   - Mimics human behavior

2. **1 Post Per Hour Maximum**
   - Well below any potential API limits
   - Prevents rapid-fire posting that triggers spam detection
   - Allows for safe automation

3. **10 Posts Per Day Maximum**
   - Well below Instagram's 25 posts/day limit
   - Provides safety margin for API rate limits
   - Prevents account from appearing spammy

## 🚨 Warning Signs

### Account May Be At Risk If:
- ❌ Posting more than 25 posts per day
- ❌ Posting multiple times within an hour
- ❌ Receiving Instagram API rate limit errors frequently
- ❌ Account gets flagged for suspicious activity

### What Happens When Limits Are Reached?

1. **Hourly Limit Reached**
   - Account automatically pauses
   - Cannot post until 1 hour has passed
   - Auto-resumes after cooldown

2. **Daily Limit Reached**
   - Account cannot post until next day
   - Daily counter resets at midnight
   - Account remains active but paused

3. **API Rate Limit Hit**
   - System detects rate limit error
   - Waits for retry period
   - Retries with exponential backoff

## ✅ Best Practices

### For Safe Automation:

1. **Use Conservative Limits**
   - Keep daily limit at 10 or below
   - Maintain 1-hour minimum delays
   - Don't override compliance settings

2. **Monitor Account Health**
   - Check logs regularly
   - Watch for rate limit errors
   - Review account status daily

3. **Respect Instagram's Guidelines**
   - Don't post spam content
   - Use high-quality media
   - Engage authentically

4. **Gradual Scaling**
   - Start with lower limits
   - Gradually increase if needed
   - Monitor for any issues

## 🔧 Customization

### Adjusting Compliance Settings

You can customize compliance settings per account, but **we strongly recommend**:

- **Minimum**: Keep `minDelaySeconds` at least 1800 (30 minutes)
- **Maximum Daily**: Don't exceed 20 posts/day (Instagram allows 25)
- **Hourly**: Keep at 1 post/hour maximum

### Example Safe Configuration
```javascript
{
  minDelaySeconds: 1800,      // 30 minutes (minimum safe)
  actionsPerHour: 1,            // 1 post/hour (recommended)
  maxDailyActions: 15           // 15 posts/day (safe)
}
```

### Example Aggressive Configuration (NOT RECOMMENDED)
```javascript
{
  minDelaySeconds: 300,        // 5 minutes (risky!)
  actionsPerHour: 2,            // 2 posts/hour (risky!)
  maxDailyActions: 25          // 25 posts/day (at Instagram's limit!)
}
```

⚠️ **Warning**: Aggressive settings increase risk of account restrictions!

## 📝 Compliance Logging

All compliance checks are logged:
- Delay enforcement
- Limit checks
- Account pausing/resuming
- Rate limit detection

Check logs at: `/tmp/backend.log`

## 🆘 If Account Gets Restricted

1. **Stop All Automation Immediately**
2. **Review Compliance Settings**
3. **Check Recent Posting Activity**
4. **Wait 24-48 Hours**
5. **Reduce Limits Further**
6. **Resume Gradually**

## 📚 References

- [Instagram Graph API Documentation](https://developers.facebook.com/docs/instagram-api/)
- [Instagram Terms of Service](https://help.instagram.com/581066165581870)
- [Meta Platform Terms](https://developers.facebook.com/terms)

## ⚖️ Legal Disclaimer

This automation tool is designed to comply with Instagram's Terms of Service. However:
- Use at your own risk
- Instagram may change policies at any time
- Account restrictions are possible even with compliance
- We are not responsible for account restrictions or bans

**Recommendation**: Always maintain manual oversight and use conservative settings.


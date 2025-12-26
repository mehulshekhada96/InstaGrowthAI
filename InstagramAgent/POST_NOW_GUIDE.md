# 📸 Post Now Functionality - Testing Guide

This guide explains how to test the "Post Now" functionality to immediately post content to Instagram.

## Overview

The "Post Now" feature allows you to post content immediately without scheduling. It uses the `postImmediately: true` parameter in the POST request.

## Prerequisites

1. ✅ Backend server running on port 3001
2. ✅ Redis running (for job queue)
3. ✅ MongoDB running (for data storage)
4. ✅ Scheduler worker running (processes the jobs)
5. ✅ User account registered
6. ✅ Instagram account connected via OAuth

## API Endpoint

**POST** `/api/posts`

**Headers:**
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "accountId": "<instagram-account-id>",
  "type": "post",  // or "reel"
  "caption": "Your caption here",
  "imageUrl": "https://example.com/image.jpg",  // Required for posts
  "videoUrl": "https://example.com/video.mp4",  // Required for reels
  "hashtags": ["#hashtag1", "#hashtag2"],
  "postImmediately": true  // ⭐ This enables immediate posting
}
```

## Testing Methods

### Method 1: Using the Test Script (Recommended)

Run the interactive test script:

```bash
cd /Users/mehulshekhada/InstagramAgent
node test-post-now.js
```

The script will:
1. Prompt for login credentials
2. Show your connected Instagram accounts
3. Let you select an account
4. Collect post details (image URL, caption, hashtags)
5. Post immediately
6. Monitor the status

### Method 2: Using cURL

#### Step 1: Login and get token
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "password": "your-password"
  }'
```

Save the token from the response.

#### Step 2: Get your accounts
```bash
curl http://localhost:3001/api/accounts \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Note the `_id` of the account you want to post to.

#### Step 3: Post immediately
```bash
curl -X POST http://localhost:3001/api/posts \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "accountId": "YOUR_ACCOUNT_ID",
    "type": "post",
    "caption": "Test post from InstaGrowth AI! 🚀",
    "imageUrl": "https://picsum.photos/1080/1080",
    "hashtags": ["#test", "#instagrowth"],
    "postImmediately": true
  }'
```

#### Step 4: Check status
```bash
curl http://localhost:3001/api/posts/CONTENT_ID/status \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Method 3: Using the Dashboard

1. Go to http://localhost:3000
2. Login to your account
3. Navigate to **Content** section
4. Create a new post
5. Select "Post Now" option (if available in UI)
6. Fill in the details and submit

## How It Works

1. **Request Received**: API receives POST request with `postImmediately: true`
2. **Content Created**: Content record is created in MongoDB
3. **Job Queued**: Job is added to Redis queue with `delay: 0` (immediate)
4. **Worker Processes**: Scheduler worker picks up the job
5. **Compliance Check**: System checks rate limits and compliance rules
6. **Instagram API**: Two-step process:
   - Step 1: Create media container
   - Step 2: Publish media
7. **Status Updated**: Content status changes to "posted"

## Status Values

- `pending` - Content created, waiting to be processed
- `scheduled` - Job queued, will be processed soon
- `processing` - Currently being posted
- `posted` - Successfully posted to Instagram
- `failed` - Posting failed (check logs)

## Troubleshooting

### Issue: "Account not found"
- Make sure you've connected an Instagram account via OAuth
- Check that the accountId matches your account

### Issue: "Account is inactive/paused"
- Activate the account in the dashboard
- Check if rate limits were hit

### Issue: "Invalid image URL"
- Image must be publicly accessible (not localhost)
- Use a service like Imgur, Cloudinary, or your own CDN
- For testing: `https://picsum.photos/1080/1080` (random image)

### Issue: "Compliance check failed"
- Check rate limits (actions per hour/day)
- Wait for the minimum delay between posts
- Check backend logs: `/tmp/backend.log`

### Issue: "Token expired"
- Re-authenticate your Instagram account
- Check token refresh cron is running

### Issue: Post stuck in "scheduled" status
- Check if scheduler worker is running: `ps aux | grep scheduler`
- Check Redis connection
- Check backend logs for errors

## Example: Complete Flow

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}' \
  | jq -r '.token')

# 2. Get accounts
ACCOUNT_ID=$(curl -s http://localhost:3001/api/accounts \
  -H "Authorization: Bearer $TOKEN" \
  | jq -r '.accounts[0]._id')

# 3. Post immediately
RESPONSE=$(curl -s -X POST http://localhost:3001/api/posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"accountId\": \"$ACCOUNT_ID\",
    \"type\": \"post\",
    \"caption\": \"Test post!\",
    \"imageUrl\": \"https://picsum.photos/1080/1080\",
    \"hashtags\": [\"#test\"],
    \"postImmediately\": true
  }")

CONTENT_ID=$(echo $RESPONSE | jq -r '.content.id')
echo "Content ID: $CONTENT_ID"

# 4. Check status (wait a few seconds first)
sleep 5
curl http://localhost:3001/api/posts/$CONTENT_ID/status \
  -H "Authorization: Bearer $TOKEN"
```

## Monitoring

### Check Backend Logs
```bash
tail -f /tmp/backend.log
```

### Check Scheduler Logs
```bash
tail -f /tmp/scheduler.log
```

### Check Queue Status
The jobs are processed by the scheduler worker. Check if it's running:
```bash
ps aux | grep "scheduler.worker"
```

## Notes

- ⚠️ **Rate Limits**: Instagram has strict rate limits. The system enforces compliance rules.
- ⚠️ **Image URLs**: Must be publicly accessible HTTPS URLs
- ⚠️ **Video URLs**: For reels, videos must be publicly accessible
- ✅ **Retry Logic**: Failed posts are automatically retried (up to 3 times)
- ✅ **Compliance**: System checks hourly/daily limits before posting

## Next Steps

1. Test with a real image URL
2. Check your Instagram account to verify the post
3. Monitor analytics in the dashboard
4. Try posting a reel/video


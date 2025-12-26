# 🎬 Instagram Reel Testing Guide

## Overview
This guide explains how to test posting Instagram Reels through the application.

## Prerequisites
- ✅ Instagram account connected via Facebook Page
- ✅ Backend server running (`npm run dev` in `backend/`)
- ✅ Dashboard running (`npm run dev` in `dashboard/`)

## Video Requirements

### Format & Specifications
- **Format**: MP4 (H.264 codec recommended)
- **Duration**: 3-90 seconds
- **Aspect Ratio**: 9:16 (portrait) - 1080x1920 pixels recommended
- **File Size**: Up to 4GB
- **Frame Rate**: 30fps recommended

### Accessibility
- **Must be publicly accessible** via HTTPS URL
- Cannot be behind authentication or paywall
- Must be directly downloadable (not requiring page interaction)

## Testing Methods

### Method 1: Via Dashboard UI (Recommended)

1. **Navigate to Content Page**
   - Go to: `http://localhost:3000/dashboard/content`

2. **Create New Reel**
   - Click "Create Content" button
   - Select your Instagram account
   - **Select "Reel" as Content Type**
   - Enter video URL (publicly accessible)
   - Add caption and hashtags
   - ✅ Check "Post Now" checkbox
   - Click "Create & Post Now"

3. **Monitor Status**
   - The UI will poll for status updates
   - You'll see "pending" → "scheduled" → "posted" status changes
   - Check backend logs for detailed progress

### Method 2: Via Test Script

1. **Run the test script**
   ```bash
   node test-reel.js
   ```

2. **Follow the prompts**
   - Login with your credentials
   - Select Instagram account
   - Enter video URL
   - Add caption and hashtags
   - Script will queue and poll for status

### Method 3: Via API Directly

```bash
curl -X POST http://localhost:3001/api/posts \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "accountId": "ACCOUNT_ID",
    "type": "reel",
    "videoUrl": "https://example.com/video.mp4",
    "caption": "Check out this amazing reel! 🎬",
    "hashtags": ["reels", "video", "test"],
    "postImmediately": true
  }'
```

## Getting a Test Video URL

### Option 1: Upload to Cloud Storage
- **AWS S3**: Upload video, make bucket public, get public URL
- **Google Cloud Storage**: Upload video, make public, get URL
- **Cloudinary**: Upload video, get delivery URL
- **Imgur**: Upload video, get direct link

### Option 2: Use Sample Video
```bash
# Example: Use a publicly accessible sample video
# Make sure it's publicly accessible and in MP4 format
```

### Option 3: Host Locally (Development Only)
```bash
# Start a simple HTTP server
cd /path/to/video/directory
python3 -m http.server 8000

# Access video at: http://localhost:8000/video.mp4
# Note: Only works if backend can access localhost:8000
```

## Troubleshooting

### Error: "Invalid OAuth access token"
- **Cause**: Token decryption issue
- **Fix**: Restart backend server (token decryption was fixed)

### Error: "videoUrl required for reels"
- **Cause**: Missing video URL in request
- **Fix**: Ensure `videoUrl` field is provided (not `imageUrl`)

### Error: "Failed to create media container"
- **Cause**: Video URL not accessible or invalid format
- **Fix**: 
  - Verify video URL is publicly accessible
  - Check video format (must be MP4)
  - Ensure video meets Instagram requirements

### Error: "Media container created but publish failed"
- **Cause**: Video processing issue or API rate limit
- **Fix**: 
  - Wait a few minutes and retry
  - Check video meets all requirements
  - Verify account has posting permissions

### Reel Status Stuck on "pending"
- **Cause**: Scheduler worker not running
- **Fix**: Start scheduler worker:
  ```bash
  cd scheduler
  node index.js
  ```

## Expected Flow

1. **Content Created** → Status: `pending`
2. **Queued for Posting** → Status: `scheduled`
3. **Creating Media Container** → Instagram API processes video
4. **Publishing Media** → Status: `posted`
5. **Success!** → Post ID returned, visible on Instagram

## Backend Logs

Watch backend logs for detailed progress:
```bash
tail -f /tmp/backend.log
```

You should see:
```
info: Posting content XXX to Instagram account @username
info: Posting reel to Instagram: https://...
info: Media container created: 123456789
info: Media published: 987654321
info: Content XXX posted successfully. Post ID: 987654321
```

## API Endpoints

### POST `/api/posts`
Create and post a reel immediately:
```json
{
  "accountId": "string",
  "type": "reel",
  "videoUrl": "https://example.com/video.mp4",
  "caption": "string",
  "hashtags": ["tag1", "tag2"],
  "postImmediately": true
}
```

### GET `/api/posts/:id/status`
Check posting status:
```json
{
  "success": true,
  "post": {
    "id": "string",
    "status": "pending|scheduled|posted|failed",
    "postedAt": "2024-01-01T00:00:00Z"
  }
}
```

## Notes

- **Cover Image**: If not provided, Instagram will auto-generate a thumbnail from the video
- **Processing Time**: Reels may take 10-30 seconds to process and publish
- **Rate Limits**: Instagram has rate limits - don't post too many reels too quickly
- **Compliance**: The system enforces delays between posts (default: 30 seconds minimum)

## Success Indicators

✅ **Success**:
- Status changes to "posted"
- Post ID is returned
- Reel appears on Instagram account
- No errors in backend logs

❌ **Failure**:
- Status stuck on "pending" or "failed"
- Error messages in logs
- No post appears on Instagram


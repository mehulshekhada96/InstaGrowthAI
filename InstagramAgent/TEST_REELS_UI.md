# 🎬 How to Test Reels from the UI

## Step-by-Step Guide

### Step 1: Open the Dashboard
1. Make sure your backend server is running (`npm run dev` in `backend/` directory)
2. Make sure your dashboard is running (`npm run dev` in `dashboard/` directory)
3. Open your browser and go to: **http://localhost:3000**
4. Login if you haven't already

### Step 2: Navigate to Content Page
1. Click on **"Content"** in the sidebar navigation (or go directly to: `http://localhost:3000/dashboard/content`)

### Step 3: Create a New Reel
1. Click the **"+ Create Content"** button (purple/pink gradient button in the top right)

### Step 4: Fill in the Reel Details

#### 4.1 Select Account
- In the **"Account"** dropdown, select your Instagram account
- Make sure the account is connected and active (not paused)

#### 4.2 Select Content Type
- In the **"Content Type"** dropdown, select **"Reel"** (not "Post")

#### 4.3 Enter Video URL
- In the **"Video URL"** field, enter a publicly accessible video URL
- **Important**: The video must be:
  - Publicly accessible (no login required)
  - In MP4 format
  - Between 3-90 seconds long
  - Portrait orientation (9:16 aspect ratio recommended)
  - Accessible via HTTPS

**Example video URLs:**
- `https://example.com/videos/my-reel.mp4`
- `https://storage.googleapis.com/bucket/video.mp4`
- `https://cdn.example.com/reels/test.mp4`

#### 4.4 Add Caption
- Enter your caption in the **"Caption"** text area
- Example: "Check out this amazing reel! 🎬 #reels #video"

#### 4.5 Add Hashtags (Optional)
- In the **"Hashtags"** field, enter comma-separated hashtags
- Example: `#reels, #video, #test, #instagram`
- Or: `reels, video, test` (without # symbols)

#### 4.6 Enable "Post Now"
- ✅ **Check the checkbox** next to **"🚀 Post Now (publish immediately)"**
- This will post the reel immediately instead of scheduling it

### Step 5: Submit and Post
1. Click the **"Create & Post Now"** button (green button)
2. You should see a success toast: **"Post queued! It will be published shortly..."**

### Step 6: Monitor the Status
1. The content card will appear in your content list
2. Watch the status change:
   - **"pending"** → Content is queued
   - **"scheduled"** → Being processed
   - **"posted"** → Successfully posted! ✅
   - **"failed"** → Something went wrong ❌

3. The UI will automatically poll for status updates every second
4. Once status changes to **"posted"**, your reel is live on Instagram!

## Visual Guide

```
┌─────────────────────────────────────────┐
│  Content Library                        │
│  [+ Create Content] ← Click this       │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│  Create New Content                    │
│                                         │
│  Account: [Select Account ▼]          │
│  Content Type: [Reel ▼] ← Select this │
│  Caption: [Enter caption...]           │
│  Video URL: [Enter video URL...] ← This│
│  Hashtags: [#tag1, #tag2]              │
│  ☑ Post Now ← Check this               │
│                                         │
│  [Create & Post Now] ← Click this      │
└─────────────────────────────────────────┘
```

## Getting a Test Video URL

### Option 1: Use a Sample Video Service
- Upload your video to **Cloudinary**, **Imgur**, or **Google Drive** (make public)
- Get the direct download link

### Option 2: Host Your Own Video
1. Upload your MP4 video to a public hosting service:
   - **AWS S3** (make bucket public)
   - **Google Cloud Storage** (make public)
   - **GitHub** (upload to repo, use raw link)
   - **Dropbox** (get public link)

2. Copy the direct download URL (should end in `.mp4`)

### Option 3: Use a Public Sample Video
Search for "sample mp4 video download" and use a publicly accessible test video.

## Troubleshooting

### ❌ "Video URL is required"
- Make sure you selected **"Reel"** as content type
- Enter a valid video URL in the Video URL field

### ❌ "videoUrl required for reels"
- The video URL field is empty
- Make sure you entered a valid URL

### ❌ Status stuck on "pending"
- Check if scheduler worker is running
- Check backend logs for errors

### ❌ Status shows "failed"
- Video URL might not be accessible
- Video format might be invalid
- Check backend logs for specific error

### ✅ Success Indicators
- Status changes to "posted"
- Post ID appears in the content card
- Reel appears on your Instagram account

## Tips

1. **Video Format**: Use MP4 format for best compatibility
2. **Video Size**: Keep videos under 4GB
3. **Duration**: Instagram reels should be 3-90 seconds
4. **Aspect Ratio**: Use 9:16 (portrait) for best results
5. **Public Access**: Video must be publicly accessible - test the URL in a private browser window first

## What Happens Behind the Scenes

1. ✅ Form submitted → Content created in database
2. ✅ Job queued → Added to posting queue
3. ✅ Scheduler picks up job → Processes after compliance delay
4. ✅ Media container created → Instagram processes video
5. ✅ Video published → Reel goes live on Instagram
6. ✅ Status updated → UI shows "posted"

## Need Help?

- Check backend logs: `tail -f /tmp/backend.log`
- Check scheduler logs: `tail -f /tmp/scheduler.log`
- Verify account is connected: Go to Accounts page
- Make sure backend and scheduler are running


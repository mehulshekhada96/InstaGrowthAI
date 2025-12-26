# Changelog

## [Latest] - 2024-12-26

### ✨ Features Added
- **Post Now Functionality**: Added ability to post content immediately without scheduling
- **Reel Support**: Full support for posting Instagram Reels with video processing
- **Instagram Posts View**: View all posts directly from Instagram accounts
- **Video Playback**: Play videos/reels directly in the UI
- **Account Filtering**: Filter posts by Instagram account
- **Real-time Status Updates**: UI updates post status automatically without refresh
- **Development Mode**: Testing mode with relaxed limits for local development

### 🔧 Improvements
- **Token Decryption**: Fixed token decryption issues for Instagram API calls
- **Media Processing**: Added polling for video/reel processing before publishing
- **Error Handling**: Enhanced error messages and logging
- **Compliance**: Implemented Instagram-compliant rate limiting (1 post/hour, 10 posts/day)
- **UI/UX**: Improved content cards with account badges and status indicators

### 🐛 Bug Fixes
- Fixed "Invalid OAuth access token" errors
- Fixed token expiration date validation
- Fixed video/reel thumbnail display
- Fixed status polling timeout
- Fixed account filtering functionality

### 📚 Documentation
- Added `INSTAGRAM_COMPLIANCE.md` - Compliance guide
- Added `DEV_MODE_TESTING.md` - Development mode guide
- Added `TEST_REELS_UI.md` - Reel testing guide
- Added `DEPLOYMENT_GUIDE.md` - Deployment instructions
- Added `REEL_TESTING_GUIDE.md` - Comprehensive reel guide

### 🔒 Security
- Implemented Instagram-compliant rate limiting
- Added automatic account pausing on limit violations
- Enhanced token encryption/decryption
- Added compliance guardrails

### 🎨 UI Enhancements
- Account filter dropdown
- View mode toggle (Scheduled vs Instagram Posts)
- Video play button overlay
- Account badges on content cards
- Real-time status updates
- Improved error messages

## Technical Details

### Backend Changes
- Updated `instagram.service.js` with video processing polling
- Fixed token decryption in `instagramGraphAPI.js`
- Enhanced `scheduler.js` with compliance checks
- Added `accounts.js` endpoint for fetching Instagram posts
- Updated `Content` model with `videoUrl` and `coverUrl` fields

### Frontend Changes
- Added account filtering UI
- Added Instagram posts view mode
- Implemented video playback functionality
- Enhanced content cards with account information
- Added real-time status polling

### Configuration
- Updated default compliance settings (1 hour delay, 1 post/hour, 10 posts/day)
- Added development mode configuration
- Updated environment variable examples


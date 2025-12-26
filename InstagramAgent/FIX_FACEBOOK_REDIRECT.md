# Fix Facebook App Redirect URI

## The Problem
Your Facebook app has the wrong redirect URI configured. It includes `ENCRYPTION_KEY` which shouldn't be there.

## Solution: Update Facebook App Settings

### Step 1: Go to Facebook Developers
1. Visit: https://developers.facebook.com/apps/
2. Select your app (App ID: 3343251765825463)

### Step 2: Update Redirect URIs
1. Go to **Settings** → **Basic**
2. Scroll down to **"Valid OAuth Redirect URIs"**
3. Look for any entry that contains:
   ```
   http://localhost:3001/api/instagram-auth/callbackENCRYPTION_KEY=...
   ```
4. **Remove** that entry completely
5. **Add** this exact URI:
   ```
   http://localhost:3001/api/instagram-auth/callback
   ```
6. Click **Save Changes**

### Step 3: Verify Settings
Make sure you have:
- ✅ **Valid OAuth Redirect URIs**: `http://localhost:3001/api/instagram-auth/callback`
- ✅ **App Domains**: `localhost` (optional, but recommended)
- ✅ **Website Site URL**: `http://localhost:3001` (optional)

### Step 4: Clear Browser Cache
1. Open your browser's developer tools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"
4. Or use: Ctrl+Shift+R (Windows/Linux) or Cmd+Shift+R (Mac)

### Step 5: Try Connecting Again
1. Go to: http://localhost:3000/dashboard/accounts
2. Click **"Connect Account"**
3. Complete the OAuth flow

## Verification

To verify the redirect URI is correct, check the OAuth URL:
1. Login to your dashboard
2. Open browser console (F12)
3. Go to Network tab
4. Click "Connect Account"
5. Check the OAuth URL - it should contain:
   ```
   redirect_uri=http%3A%2F%2Flocalhost%3A3001%2Fapi%2Finstagram-auth%2Fcallback
   ```
   (URL encoded version of: `http://localhost:3001/api/instagram-auth/callback`)

## Common Issues

### Issue: "Redirect URI mismatch"
- **Cause**: Facebook app settings don't match backend .env
- **Fix**: Make sure both have: `http://localhost:3001/api/instagram-auth/callback`

### Issue: "No token provided" error
- **Cause**: Old redirect URI still cached in Facebook
- **Fix**: Update Facebook app settings and clear browser cache

### Issue: Still seeing ENCRYPTION_KEY in URL
- **Cause**: Browser cache or Facebook app still has old URI
- **Fix**: Clear browser cache AND update Facebook app settings

## Quick Test

Test if the callback route works:
```bash
curl "http://localhost:3001/api/instagram-auth/callback?code=test&state=test"
```

Should redirect to dashboard (not return "No token provided" error).


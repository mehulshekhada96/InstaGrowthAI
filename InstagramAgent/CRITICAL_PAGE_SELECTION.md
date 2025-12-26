# ⚠️ CRITICAL: Page Selection During OAuth

## The Problem

Even though you've granted permissions in Facebook settings, the API returns empty pages array. This happens because **you must select pages DURING the OAuth flow**, not just in settings afterward.

## Why This Happens

Facebook's OAuth flow has two stages:
1. **Initial OAuth** - Where you grant permissions
2. **Settings Review** - Where you can review/change permissions later

If you don't select pages during Stage 1, the app won't have access even if you grant it in Stage 2.

## Solution: Re-authorize and Select Pages

### Step 1: Remove App Completely

1. Go to: https://www.facebook.com/settings?tab=business_tools
2. Find "IGGrowth AI" app
3. Click **"Remove"** or **"Delete"**
4. Confirm removal

### Step 2: Clear Browser Data

1. Open browser Developer Tools (F12)
2. Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
3. Click **"Clear site data"**
4. Or manually clear cookies for `localhost:3000` and `localhost:3001`

### Step 3: Start Fresh OAuth Flow

1. Go to: http://localhost:3000/dashboard/accounts
2. Click **"Connect Account"**
3. **IMPORTANT**: When Facebook shows the OAuth dialog:

   **First Screen - Permissions:**
   - ✅ Check ALL permissions
   - ✅ Make sure `pages_show_list` is checked
   - Click **"Continue"**

   **Second Screen - Page Selection (CRITICAL!):**
   - Facebook will show: **"Select Pages"** or **"Choose Pages"**
   - **YOU MUST SELECT "Dil Se Sanatani"**
   - Don't skip this screen!
   - Make sure the checkbox is checked
   - Click **"Done"** or **"Continue"**

4. Complete the OAuth flow

### Step 4: Verify

After connecting, check backend logs:
```bash
tail -f /tmp/backend.log | grep -E "Pages|pages|Found"
```

You should see:
```
✅ Found 1 page(s)
📄 Page 1: ID=..., Name="Dil Se Sanatani", HasIG=true
```

## What NOT to Do

❌ Don't just grant permissions in Facebook settings after OAuth
❌ Don't skip the page selection screen during OAuth
❌ Don't assume permissions in settings = OAuth access

## What TO Do

✅ Remove app completely first
✅ Start fresh OAuth flow
✅ Select pages during OAuth (not after)
✅ Wait for OAuth to complete fully

## If Still Not Working

Check if Facebook is showing the page selection screen:

1. During OAuth, look for a screen titled:
   - "Select Pages"
   - "Choose Pages"  
   - "Grant Access to Pages"
   - "Which pages should IGGrowth AI access?"

2. If you DON'T see this screen:
   - The app might not have `pages_show_list` permission approved
   - Go to: https://developers.facebook.com/apps/
   - Select your app
   - Go to **App Review** → **Permissions and Features**
   - Make sure `pages_show_list` is **Approved** (not just requested)

## Debug: Check Token Permissions

After OAuth, you can check what the token has:

1. Get your access token from backend logs
2. Visit: https://developers.facebook.com/tools/debug/accesstoken/
3. Paste the token
4. Check "Scopes" - should include `pages_show_list`
5. Check "Granular Scopes" - should show your page

## Expected OAuth Flow

1. **Screen 1**: Permissions request
   - Shows: "IGGrowth AI wants to access..."
   - Check all permissions
   - Click Continue

2. **Screen 2**: Page Selection ⭐ **THIS IS CRITICAL**
   - Shows: "Select Pages" or "Choose Pages"
   - Lists: "Dil Se Sanatani", "Mehul Shekhada", etc.
   - **SELECT "Dil Se Sanatani"**
   - Click Done/Continue

3. **Screen 3**: Confirmation
   - Shows: "You've granted access"
   - Redirects back to app

If Screen 2 doesn't appear, the app doesn't have proper permissions approved in Facebook Developer Console.


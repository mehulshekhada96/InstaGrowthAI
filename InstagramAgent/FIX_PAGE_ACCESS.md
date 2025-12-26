# Fix: App Can't Access Your Facebook Page

## The Problem

Your Facebook Page "Dil Se Sanatani" with Instagram "@heartfelt_sanatani" exists and is connected, but the app can't access it. This happens when:

1. ✅ You have the page
2. ✅ Instagram is linked to the page  
3. ❌ The app doesn't have permission to access the page

## Solution: Grant App Access to Your Page

### Step 1: Remove Old App Permissions

1. Go to: https://www.facebook.com/settings?tab=business_tools
2. Find your app (or search for it)
3. Click **"Remove"** or **"Revoke Access"**
4. This clears any old/cached permissions

### Step 2: Grant Page Access During OAuth

When you click "Connect Account" and Facebook asks for permissions:

1. **Make sure you check ALL permissions:**
   - ✅ pages_show_list
   - ✅ pages_read_engagement  
   - ✅ pages_manage_posts
   - ✅ instagram_basic
   - ✅ instagram_content_publish

2. **IMPORTANT: Select Your Page**
   - Facebook will show a list of pages
   - **You must select "Dil Se Sanatani"** 
   - Don't skip this step!
   - Make sure the checkbox is checked

3. **Grant Access**
   - Click "Continue" or "Allow"
   - Complete the OAuth flow

### Step 3: Verify Page Access

After connecting, check:

1. Go to: https://www.facebook.com/settings?tab=business_tools
2. Find your app
3. Click on it
4. You should see "Dil Se Sanatani" listed under "Pages"

### Step 4: Try Connecting Again

1. Go to: http://localhost:3000/dashboard/accounts
2. Click **"Connect Account"**
3. **Make sure to select your page** when Facebook asks
4. Grant all permissions

## Alternative: Grant Access via Facebook Page Settings

If OAuth still doesn't work:

1. Go to your Facebook Page: https://www.facebook.com/DilSeSanatani (or your page URL)
2. Click **Settings** (left sidebar)
3. Click **Page Roles** (left menu)
4. Scroll down to **"Apps"** section
5. Click **"Add App"** or **"Manage Apps"**
6. Find your app and grant it access
7. Make sure it has these permissions:
   - Manage Page
   - Post on behalf of Page
   - Read Page Insights

## Debug: Check What's Happening

If it still doesn't work, check the backend logs:

```bash
tail -f /tmp/backend.log | grep -E "pages|Pages|Instagram|error"
```

Look for:
- Number of pages found
- Permission errors
- API response details

## Common Issues

### Issue: "No pages found" even after granting access

**Solution:**
1. Wait 2-3 minutes (Facebook needs time to sync)
2. Clear browser cache
3. Try disconnecting and reconnecting
4. Make sure you're logged into Facebook with the same account

### Issue: Page doesn't appear in OAuth selection

**Solution:**
1. Make sure you're an admin of the page
2. Check: https://www.facebook.com/pages/manage
3. Verify "Dil Se Sanatani" is listed
4. If not, ask the page admin to add you

### Issue: Instagram account not linked

**Solution:**
1. Go to Facebook Page → Settings → Instagram
2. Make sure "@heartfelt_sanatani" is connected
3. If not, click "Connect Account" and link it

## Quick Checklist

Before trying again:

- [ ] Removed old app permissions
- [ ] Cleared browser cache
- [ ] Verified you're admin of "Dil Se Sanatani" page
- [ ] Verified Instagram "@heartfelt_sanatani" is linked to page
- [ ] Ready to select page during OAuth flow
- [ ] Backend restarted (already done ✅)

## Still Not Working?

The backend now has:
- ✅ Additional permissions requested
- ✅ Multiple methods to fetch pages
- ✅ Better error logging

Try connecting again and check the logs if it fails.


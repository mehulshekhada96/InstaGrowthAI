# Setup Guide: Facebook Page + Instagram Business Account

## Why You Need This

Instagram Graph API requires:
1. ✅ A **Facebook Page** (not just a personal profile)
2. ✅ An **Instagram Business Account** (not a personal account)
3. ✅ The Instagram account must be **linked** to the Facebook Page
4. ✅ You must be an **admin** of the Facebook Page

## Step-by-Step Setup

### Step 1: Create a Facebook Page

1. Go to: https://www.facebook.com/pages/create
2. Choose **"Business or Brand"**
3. Fill in:
   - Page Name (e.g., "My Business")
   - Category (choose relevant category)
   - Description
4. Click **"Create Page"**
5. Complete the setup wizard

### Step 2: Convert Instagram to Business Account

**Option A: If you already have an Instagram account:**

1. Open Instagram app (mobile)
2. Go to your **Profile**
3. Tap the **☰ menu** (top right)
4. Go to **Settings** → **Account**
5. Tap **"Switch to Professional Account"**
6. Choose **"Business"**
7. Connect to your Facebook Page (created in Step 1)
8. Complete the setup

**Option B: Create a new Instagram Business Account:**

1. Download Instagram app
2. Sign up with email/phone
3. During setup, choose **"Business Account"**
4. Connect to your Facebook Page

### Step 3: Link Instagram to Facebook Page

1. Go to your Facebook Page
2. Click **Settings** (left sidebar)
3. Click **Instagram** (in left menu)
4. Click **"Connect Account"**
5. Enter your Instagram username and password
6. Confirm the connection

**OR via Instagram:**

1. Open Instagram app
2. Go to **Settings** → **Account** → **Linked Accounts**
3. Select **Facebook**
4. Choose your Facebook Page
5. Confirm linking

### Step 4: Verify You're an Admin

1. Go to your Facebook Page
2. Click **Settings** → **Page Roles**
3. Make sure your name appears as **"Admin"**
4. If not, ask the current admin to add you

### Step 5: Grant Permissions in Facebook App

1. Go to: https://developers.facebook.com/apps/
2. Select your app
3. Go to **App Review** → **Permissions and Features**
4. Make sure these are approved:
   - ✅ `pages_show_list`
   - ✅ `instagram_basic`
   - ✅ `instagram_content_publish`
   - ✅ `pages_read_engagement`

### Step 6: Try Connecting Again

1. Go to: http://localhost:3000/dashboard/accounts
2. Click **"Connect Account"**
3. When Facebook asks for permissions:
   - ✅ Check **"pages_show_list"**
   - ✅ Check **"instagram_basic"**
   - ✅ Check **"instagram_content_publish"**
   - ✅ Check **"pages_read_engagement"**
4. Select your Facebook Page when prompted
5. Complete the connection

## Troubleshooting

### Issue: "No pages found" after creating page

**Solutions:**
1. Wait 5-10 minutes (Facebook needs time to sync)
2. Make sure you're logged into Facebook with the same account
3. Check that you're an admin: https://www.facebook.com/pages/manage
4. Try disconnecting and reconnecting Instagram

### Issue: "Instagram Business Account not found"

**Solutions:**
1. Make sure Instagram account is set to **Business** (not Creator or Personal)
2. Verify Instagram is linked to Facebook Page:
   - Facebook Page → Settings → Instagram
   - Should show your Instagram username
3. Check Instagram account type:
   - Instagram → Settings → Account → Switch to Professional Account
   - Should say "Business Account"

### Issue: "Permission denied"

**Solutions:**
1. Re-authorize the app:
   - Go to: https://www.facebook.com/settings?tab=business_tools
   - Find your app
   - Click **"Remove"**
   - Try connecting again
2. Check app permissions in Facebook Developer Console
3. Make sure all required permissions are approved

### Issue: Page appears but Instagram account doesn't

**Solutions:**
1. Unlink and relink Instagram from Facebook Page
2. Make sure Instagram account type is "Business" (not "Creator")
3. Check Instagram account is not restricted or banned

## Quick Checklist

Before connecting, verify:

- [ ] Facebook Page exists and you're an admin
- [ ] Instagram account is set to "Business Account"
- [ ] Instagram is linked to Facebook Page
- [ ] You've granted all required permissions
- [ ] App has required permissions approved in Facebook Developer Console

## Testing Your Setup

Test if everything is configured correctly:

1. **Check Facebook Page:**
   ```
   Visit: https://www.facebook.com/pages/manage
   Should see your page listed
   ```

2. **Check Instagram Link:**
   ```
   Facebook Page → Settings → Instagram
   Should show your Instagram username
   ```

3. **Check Instagram Account Type:**
   ```
   Instagram App → Settings → Account
   Should say "Business Account"
   ```

4. **Check Permissions:**
   ```
   Visit: https://www.facebook.com/settings?tab=business_tools
   Should see your app with permissions listed
   ```

## Still Having Issues?

Check the backend logs:
```bash
tail -f /tmp/backend.log | grep -E "pages|Instagram|error"
```

Look for:
- Number of pages found
- Instagram Business Account IDs
- Permission errors
- Token scopes

## Alternative: Use Test Account

For testing purposes, you can use Facebook's test accounts:
1. Go to: https://developers.facebook.com/apps/
2. Select your app
3. Go to **Roles** → **Test Users**
4. Create a test user
5. Create a test page for that user
6. Link Instagram test account


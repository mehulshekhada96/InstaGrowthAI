# 🔍 Diagnose "No Facebook Pages Found" Error

## Quick Checks

### 1. Do You Have a Facebook Page?

**Check via Facebook:**
1. Go to: https://www.facebook.com/pages/manage
2. Do you see any pages listed?
   - ✅ **Yes** → Go to Step 2
   - ❌ **No** → Create one at https://www.facebook.com/pages/create

### 2. Are You Admin of the Page?

**Check Page Roles:**
1. Go to your Facebook Page
2. Click **Settings** → **Page Roles**
3. Verify you're listed as **Admin** (not Editor, Moderator, etc.)
4. Only **Admins** can grant app permissions

### 3. Did You Grant All Permissions?

**Check App Permissions:**
1. Go to: https://www.facebook.com/settings?tab=business_tools
2. Find "IGGrowth AI" app
3. Click **View and edit**
4. Make sure **pages_show_list** permission is granted
5. If not, disconnect and reconnect

---

## 🔍 Check Backend Logs

After trying to connect, check your backend logs for:

### Look for these log messages:

```
✅ "Token verified for user: [Your Name] ([User ID])"
   → Token is working

✅ "Found X Facebook pages for user..."
   → Shows how many pages were found

✅ "Page details: [{id: '...', name: '...', hasIG: true}]"
   → Shows page information

❌ "No pages found. Response structure: {...}"
   → Shows what Facebook API returned
```

### Common Log Patterns:

**Pattern 1: Empty array**
```
Pages API response data: { data: [] }
```
**Meaning:** User has no pages OR didn't grant `pages_show_list` permission

**Pattern 2: Permission error**
```
Error: (#200) Requires pages_show_list permission
```
**Meaning:** Permission not granted during OAuth

**Pattern 3: User has pages but API returns empty**
```
User has 1 pages according to count
Found 0 Facebook pages
```
**Meaning:** Permission issue or page not accessible

---

## 🛠️ Troubleshooting Steps

### Step 1: Verify You Have a Page
```bash
# Open in browser:
https://www.facebook.com/pages/manage
```

### Step 2: Check Page Admin Status
1. Go to your page
2. Settings → Page Roles
3. Confirm you're Admin

### Step 3: Disconnect and Reconnect App
1. Go to: https://www.facebook.com/settings?tab=business_tools
2. Find "IGGrowth AI"
3. Click **Remove** or **Disconnect**
4. Go back to InstaGrowth AI dashboard
5. Click "Connect Account" again
6. **Make sure to grant ALL permissions** when prompted

### Step 4: Check Backend Logs
```bash
# In your backend terminal, look for:
- "Token verified for user: ..."
- "Found X Facebook pages..."
- Any error messages
```

### Step 5: Test Token Manually (Advanced)

You can test the token manually:

1. Get your access token from backend logs
2. Test in browser:
```
https://graph.facebook.com/v18.0/me/accounts?access_token=YOUR_TOKEN
```

Should return:
```json
{
  "data": [
    {
      "id": "PAGE_ID",
      "name": "Page Name",
      ...
    }
  ]
}
```

If it returns `{"data": []}`, you have no pages or permission issue.

---

## ✅ Quick Fix Checklist

- [ ] Created a Facebook Page
- [ ] Verified you're Admin of the page
- [ ] Disconnected app from Facebook
- [ ] Reconnected and granted ALL permissions
- [ ] Checked backend logs for detailed error
- [ ] Verified `pages_show_list` permission is granted

---

## 🚨 Still Not Working?

If you've completed all steps:

1. **Check backend logs** - Look for the detailed error messages
2. **Verify token** - Test the token manually (see Step 5 above)
3. **Check Facebook App Settings**:
   - Go to developers.facebook.com/apps
   - Select your app
   - Settings → Basic
   - Verify redirect URI matches exactly

---

## 📝 Common Issues

### Issue: "User has pages but API returns empty"
**Solution:** Permission not granted. Disconnect and reconnect, making sure to grant `pages_show_list`.

### Issue: "Permission denied"
**Solution:** User didn't grant permission during OAuth. Reconnect and grant all permissions.

### Issue: "No pages found"
**Solution:** User actually has no pages. Create one at facebook.com/pages/create.

---

## 💡 Pro Tip

**Check backend logs immediately after connecting** - they will show exactly what Facebook API returned, which will tell you the exact issue.


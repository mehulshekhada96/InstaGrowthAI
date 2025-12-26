# 🔧 Facebook App Setup Guide

## Error: "Invalid app ID"

This error occurs when the Facebook App ID is not properly configured. Follow these steps to fix it:

---

## 📋 Step 1: Create a Facebook App

1. Go to [Facebook Developers](https://developers.facebook.com/apps/)
2. Click **"Create App"**
3. Select **"Business"** as the app type
4. Fill in:
   - **App Name**: InstaGrowth AI (or your preferred name)
   - **App Contact Email**: Your email
   - Click **"Create App"**

---

## 🔑 Step 2: Get Your App ID and Secret

1. In your app dashboard, go to **Settings** → **Basic**
2. Copy your **App ID** (numeric, e.g., `1234567890123456`)
3. Copy your **App Secret** (click "Show" to reveal it)

---

## ⚙️ Step 3: Configure Instagram Product

1. In the left sidebar, click **"Add Product"**
2. Find **"Instagram"** and click **"Set Up"**
3. Select **"Instagram Graph API"**
4. Complete the setup wizard

---

## 🔗 Step 4: Configure OAuth Redirect URI

1. Go to **Settings** → **Basic**
2. Scroll to **"Valid OAuth Redirect URIs"**
3. Add your redirect URI:
   ```
   http://localhost:3001/api/instagram-auth/callback
   ```
   (For production, add your production URL)

---

## 📝 Step 5: Update Your .env File

Open `backend/.env` and add:

```env
FACEBOOK_APP_ID=your-actual-app-id-here
FACEBOOK_APP_SECRET=your-actual-app-secret-here
FACEBOOK_REDIRECT_URI=http://localhost:3001/api/instagram-auth/callback
```

**Important**: Replace `your-actual-app-id-here` with your real App ID (numeric string)

---

## ✅ Step 6: Verify Configuration

1. Restart your backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Check if the App ID is loaded:
   ```bash
   # In backend directory
   node -e "require('dotenv').config(); console.log('App ID:', process.env.FACEBOOK_APP_ID)"
   ```

---

## 🚨 Common Issues

### Issue 1: App ID is undefined
**Solution**: Make sure your `.env` file is in the `backend/` directory and contains `FACEBOOK_APP_ID=...`

### Issue 2: Invalid App ID format
**Solution**: Facebook App IDs are numeric strings (e.g., `1234567890123456`). Make sure there are no spaces or extra characters.

### Issue 3: App not approved for Instagram
**Solution**: 
- Make sure you've added the Instagram product to your app
- Your Instagram account must be a **Business** or **Creator** account
- Your Facebook Page must be connected to your Instagram account

### Issue 4: Redirect URI mismatch
**Solution**: Make sure the redirect URI in your `.env` matches exactly what you added in Facebook App settings.

---

## 🔍 Testing

After configuration, test the OAuth flow:

1. Start your backend server
2. Make a GET request to `/api/instagram-auth/oauth-url` (with authentication)
3. You should get a valid OAuth URL without errors

---

## 📚 Additional Resources

- [Facebook App Setup Guide](https://developers.facebook.com/docs/instagram-api/getting-started)
- [Instagram Graph API Documentation](https://developers.facebook.com/docs/instagram-api)
- [OAuth Flow Guide](https://developers.facebook.com/docs/facebook-login/web)

---

## ⚠️ Security Notes

- **Never commit** your `.env` file to git
- Keep your App Secret secure
- Use different App IDs for development and production
- Regularly rotate your App Secret in production


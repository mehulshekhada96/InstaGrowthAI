# 🔄 OAuth Redirect URI Configuration

## Important: Two Different Redirects!

There are **TWO different redirect URIs** in the OAuth flow:

---

## 1. FACEBOOK_REDIRECT_URI → **BACKEND** (Port 3001)

**Purpose**: Facebook OAuth server redirects here after user authorizes

**Configuration**:
```env
FACEBOOK_REDIRECT_URI=http://localhost:3001/api/instagram-auth/callback
```

**Why Backend?**
- Facebook sends the authorization `code` here
- Backend needs to exchange the code for an access token
- Backend processes the OAuth callback
- This endpoint is PUBLIC (no authentication required)

**In Facebook App Settings:**
- Go to **Settings** → **Basic**
- Add to **"Valid OAuth Redirect URIs"**:
  ```
  http://localhost:3001/api/instagram-auth/callback
  ```

---

## 2. FRONTEND_URL → **FRONTEND** (Port 3003)

**Purpose**: Backend redirects here after processing OAuth

**Configuration**:
```env
FRONTEND_URL=http://localhost:3003
```

**Why Frontend?**
- Backend redirects user here after successful connection
- Shows success/error messages to user
- User-friendly dashboard experience

**Not used in Facebook App Settings** - This is internal only

---

## 🔄 Complete OAuth Flow

```
1. User clicks "Connect" 
   → Frontend (3003) calls Backend (3001) /api/instagram-auth/oauth-url

2. User redirected to Facebook
   → Facebook OAuth login page

3. Facebook redirects back
   → BACKEND (3001) /api/instagram-auth/callback?code=...
   → Backend exchanges code for token
   → Backend saves account

4. Backend redirects to Frontend
   → FRONTEND (3003) /dashboard/accounts?connected=true
   → Shows success message
```

---

## ⚙️ Configuration Summary

### Backend `.env` file:
```env
# Facebook redirects HERE (must match Facebook App settings)
FACEBOOK_REDIRECT_URI=http://localhost:3001/api/instagram-auth/callback

# Backend redirects HERE after processing
FRONTEND_URL=http://localhost:3003
```

### Frontend `.env` file:
```env
# Frontend calls backend API
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## ✅ Checklist

- [ ] `FACEBOOK_REDIRECT_URI` points to **BACKEND** (port 3001)
- [ ] `FRONTEND_URL` points to **FRONTEND** (port 3003)
- [ ] Facebook App Settings has `FACEBOOK_REDIRECT_URI` in "Valid OAuth Redirect URIs"
- [ ] Backend is running on port 3001
- [ ] Frontend is running on port 3003

---

## 🚨 Common Mistakes

### ❌ Wrong: Redirecting to Frontend
```env
FACEBOOK_REDIRECT_URI=http://localhost:3003/callback  # WRONG!
```
**Problem**: Frontend can't exchange code for token (needs App Secret)

### ✅ Correct: Redirecting to Backend
```env
FACEBOOK_REDIRECT_URI=http://localhost:3001/api/instagram-auth/callback  # CORRECT!
```
**Why**: Backend has App Secret to exchange code

---

## 📝 Port Summary

| Service | Port | Purpose |
|---------|------|---------|
| **Backend API** | 3001 | Receives OAuth callback from Facebook |
| **Frontend Dashboard** | 3003 | Shows UI to user |
| **AI Engine** | 5000 | Content generation |
| **MongoDB** | 27017 | Database |
| **Redis** | 6379 | Queue & cache |

---

## 🔍 Verification

Check your backend logs when connecting:
```
✅ "Found X Facebook pages for user..."
✅ "Using first page: PAGE_ID (Page Name)"
✅ Redirecting to: http://localhost:3003/dashboard/accounts?connected=true
```

If you see errors about redirect URI mismatch, check:
1. Facebook App Settings → Valid OAuth Redirect URIs
2. Backend `.env` → `FACEBOOK_REDIRECT_URI`
3. They must match EXACTLY (including http/https, port, path)


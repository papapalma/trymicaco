# 🚀 Quick Start - Test Your PWA

## Step 1: Preview the Production Build

Run this command in the Frontend directory:
```bash
npm run preview
```

The app will be available at: **http://localhost:4173**

## Step 2: Open in Chrome or Edge

1. Open the URL in Chrome or Microsoft Edge browser
2. Press F12 to open DevTools

## Step 3: Verify PWA Setup

### Check Manifest
1. In DevTools, go to **Application** tab
2. Click **Manifest** in the left sidebar
3. You should see:
   - Name: "MICACO - Mindoro Island Coconut Agriculture Cooperative"
   - Short name: "MICACO"
   - Icons: 8 icons listed
   - Start URL: "/"
   - Display: "standalone"

### Check Service Worker
1. In DevTools Application tab
2. Click **Service Workers** in the left sidebar
3. You should see:
   - ✅ Status: Activated and running
   - Source: service-worker.js
   - Scope: http://localhost:4173/

### Check Cache
1. In DevTools Application tab
2. Click **Cache Storage**
3. Expand **micaco-v1**
4. You should see cached files:
   - index.html
   - index.css
   - Icons
   - Assets

## Step 4: Test Installation

### Option A: Install Icon
Look for a ⊕ or 🔽 icon in the browser address bar
- Click it
- Click "Install"

### Option B: Custom Install Banner
- A floating "Install App" button should appear in bottom-right
- Or a banner in bottom-left
- Click the Install button

### Option C: Manual Install
1. Click the 3-dot menu (⋮) in Chrome
2. Select "Install MICACO..."
3. Confirm installation

## Step 5: Test Offline Mode

1. With the app open, go to DevTools > **Network** tab
2. Check the **Offline** checkbox (top of Network tab)
3. Reload the page (Ctrl+R or F5)
4. ✅ The app should still load!
5. Try navigating to different pages
6. Uncheck Offline to restore connection

## Step 6: Test Update Notification

1. Make a small change to any file (e.g., add a comment to App.tsx)
2. Run `npm run build` again
3. Refresh the page
4. You should see an update notification appear
5. Click "Refresh" to update

## Step 7: Verify Installed App

After installation:
- Check your desktop for MICACO app icon
- Check Windows Start Menu
- Open the installed app
- Notice: No browser UI, runs standalone!

## 🎯 Expected Results

✅ Install prompt appears  
✅ App installs successfully  
✅ Runs in standalone window  
✅ Works offline (except API calls)  
✅ Update notification appears after rebuild  
✅ Icons display correctly  
✅ Manifest loads without errors  
✅ Service worker registers successfully  

## ⚠️ Common Issues

**Install button doesn't appear?**
- Wait a few seconds after page load
- Make sure using production build (npm run preview, not npm run dev)
- Try in Incognito mode first
- Check console for errors

**Service worker not working?**
- Clear cache: DevTools > Application > Clear storage
- Unregister old workers: DevTools > Application > Service Workers > Unregister
- Reload page

**Offline mode not working?**
- Visit pages while online first (to cache them)
- API calls won't work offline (expected behavior)
- Check cache has files: DevTools > Application > Cache Storage

## 📱 Test on Mobile

### Android
1. Deploy to a server with HTTPS (or use ngrok for testing)
2. Open in Chrome on Android
3. Tap menu > "Install app"
4. Check home screen for app icon

### iOS
1. Deploy to HTTPS server
2. Open in Safari on iOS
3. Tap Share button
4. Tap "Add to Home Screen"
5. Check home screen for icon

## 🎉 Success Indicators

When everything works:
- ✅ App icon on desktop/home screen
- ✅ Opens in standalone window (no browser UI)
- ✅ Works offline for basic navigation
- ✅ Shows custom install prompt
- ✅ Displays update notifications
- ✅ Lighthouse PWA score > 90

## 🔍 Lighthouse Audit

Run a PWA audit:
1. DevTools > **Lighthouse** tab
2. Select "Progressive Web App"
3. Click "Analyze page load"
4. Should score 90+ with all checks passing

---

**Ready to deploy?** Check [PWA_IMPLEMENTATION.md](PWA_IMPLEMENTATION.md) for deployment notes!

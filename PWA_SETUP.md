# PWA Icon Generation Guide

## Quick Setup

The PWA requires icons in multiple sizes. You have two options:

### Option 1: Auto-generate from SVG (Recommended)

Run the icon generation script:

```bash
cd Frontend
npm install sharp --save-dev
node generate-pwa-icons.js
```

This will automatically create all required icon sizes from your existing `micaco-mark.svg` logo.

### Option 2: Manual Creation

If you prefer to create icons manually:

1. Create a folder: `Frontend/public/icons/`
2. Create PNG icons in the following sizes:
   - 72x72
   - 96x96
   - 128x128
   - 144x144
   - 152x152
   - 192x192 (required for Android)
   - 384x384
   - 512x512 (required for Android)

Name them as: `icon-{size}.png` (e.g., `icon-192x192.png`)

### Option 3: Use Online Tool

1. Visit https://realfavicongenerator.net/ or https://www.pwabuilder.com/imageGenerator
2. Upload your `micaco-mark.svg` or a 512x512 PNG version
3. Download the generated icon pack
4. Extract to `Frontend/public/icons/`

## Screenshots (Optional)

For better app store listing, add screenshots to `Frontend/public/screenshots/`:
- `desktop-1.png` (1280x720) - Desktop view
- `mobile-1.png` (540x720) - Mobile view

## Testing PWA Installation

After generating icons:

1. Build the app: `npm run build`
2. Serve the build: `npm run preview`
3. Open in Chrome/Edge and look for the install icon in the address bar
4. Or open DevTools > Application > Manifest to verify

## PWA Features Included

- ✅ Offline support via Service Worker
- ✅ Installable on desktop and mobile
- ✅ App shortcuts for quick access
- ✅ Background sync capability
- ✅ Push notifications ready
- ✅ Automatic updates with user prompt
- ✅ Custom install button
- ✅ Caching strategy for performance

# Environment & Cloudinary Setup Guide

## Quick Start

```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your actual Cloudinary credentials
# Get credentials from: https://cloudinary.com/console
```

## Required Environment Variables

### Cloudinary (Audio/Image Hosting)
```env
# For Expo app runtime
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
EXPO_PUBLIC_CLOUDINARY_API_KEY=your_api_key
EXPO_PUBLIC_CLOUDINARY_API_SECRET=your_api_secret

# For Node.js scripts (same values, different prefix)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Why dual names?** `EXPO_PUBLIC_*` is required by Expo to expose vars to the React Native app. The plain `CLOUDINARY_*` names are for Node.js upload scripts. Both use the same values.

## Cloudinary Setup

1. **Create Account**: https://cloudinary.com/users/register/free
2. **Get Credentials**: Dashboard -> Settings -> Account -> API Keys
3. **Add to .env** (see above)
4. **Test**: `node scripts/upload-numbers-audio.js`

### Upload Audio Files

```bash
# Using the upload script (recommended)
yarn upload-audio

# Or manually: upload to Cloudinary dashboard, folder "studykey-audio"
```

### Audio File Naming Convention
- Letters: `A.mp3`, `B.mp3`
- Sentences: `S-A.mp3`, `S-Bear.mp3`
- Pronunciations: `p-A.mp3`, `P-Bear.mp3`
- Animals: `Bear.mp3`, `Cat.mp3`

### APK Size Impact
| Metric | Without Cloudinary | With Cloudinary |
|--------|-------------------|-----------------|
| APK Size | ~276MB | ~50MB |
| Audio Loading | Local files | CDN-optimized |

## Using Environment Variables

### In Expo/React Native Code
```typescript
const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
```

### In Node.js Scripts
```javascript
require('dotenv').config();
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
```

## Security Rules
- `.env` is gitignored - NEVER commit credentials
- Use `.env.example` as documentation template
- Validate env vars before use (exit if missing)
- Regenerate credentials immediately if accidentally committed

## Troubleshooting

**"Environment variable not found"** - Restart dev server (`yarn start --clear`), check `.env` exists and spelling is correct.

**"Permission denied / 404 from Cloudinary"** - Verify credentials in Cloudinary dashboard.

**Variables not updating** - Stop server, run `yarn start --clear`.

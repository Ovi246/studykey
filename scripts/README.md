# Scripts Documentation

## Audio Upload Scripts

### Prerequisites

1. **Install dependencies**:
   ```bash
   npm install cloudinary dotenv
   ```

2. **Configure environment variables**:
   - Copy `.env.example` to `.env` in the project root
   - Add your Cloudinary credentials from https://cloudinary.com/console
   - Variables needed:
     - `CLOUDINARY_CLOUD_NAME`
     - `CLOUDINARY_API_KEY`
     - `CLOUDINARY_API_SECRET`

### Available Scripts

#### `upload-numbers-audio.js`
Uploads number-objects category audio files to Cloudinary with proper naming.

**Usage**:
```bash
node scripts/upload-numbers-audio.js
```

**What it does**:
- Maps audio files from `/audios` folder to card IDs (1-20)
- Uploads word audio: `{object}.mp3` → `study-key/numbers-objects_{id}_word.mp3`
- Uploads sentence audio: `s-{object}.mp3` → `study-key/numbers-objects_{id}_sentence.mp3`
- Skips missing files and reports errors

**Example mapping**:
- `plane.mp3` → `study-key/numbers-objects_1_word.mp3`
- `s-plane.mp3` → `study-key/numbers-objects_1_sentence.mp3`
- `train.mp3` → `study-key/numbers-objects_2_word.mp3`
- `s-train.mp3` → `study-key/numbers-objects_2_sentence.mp3`

#### `upload-to-cloudinary.js`
General purpose audio upload script.

**Usage**:
```bash
node scripts/upload-to-cloudinary.js
```

### Security Notes

⚠️ **NEVER commit credentials to git**
- `.env` is in `.gitignore` for security
- Use `.env.example` as a template
- Never hardcode API keys in scripts

### Troubleshooting

**Error: "Cloudinary credentials not found"**
- Make sure `.env` file exists in project root
- Verify all three Cloudinary variables are set
- Check for typos in variable names

**Error: "File not found"**
- Verify audio files exist in `/audios` folder
- Check file naming matches expected pattern
- Script uses case-insensitive file matching

**Upload failures**
- Check Cloudinary account limits
- Verify API credentials are correct
- Check network connection

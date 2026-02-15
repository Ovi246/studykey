const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Configure Cloudinary from environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Validate Cloudinary configuration
if (!process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET) {
  console.error('❌ Error: Cloudinary credentials not found in .env file');
  console.error('📝 Please copy .env.example to .env and add your Cloudinary credentials');
  process.exit(1);
}

// Mapping of number to audio file name
const numberMapping = {
  1: 'one.mp3',
  2: 'two.mp3',
  3: 'three.mp3',
  4: 'four.mp3',
  5: 'five.mp3',
  6: 'six.mp3',
  7: 'seven.mp3',
  8: 'eight.mp3',
  9: 'nine.mp3',
  10: 'ten.mp3',
  11: '11.mp3',
  12: '12.mp3',
  13: '13.mp3',
  14: '14.mp3',
  15: '15.mp3',
  16: '16.mp3',
  17: '17.mp3',
  18: '18.mp3',
  19: '19.mp3',
  20: '20.mp3'
};

// Function to find audio file (case-insensitive)
function findAudioFile(audioDir, fileName) {
  const files = fs.readdirSync(audioDir);
  const normalized = fileName.toLowerCase();

  // Try exact match first
  if (files.includes(fileName)) {
    return path.join(audioDir, fileName);
  }

  // Try case-insensitive match
  const match = files.find(f => f.toLowerCase() === normalized);
  if (match) {
    return path.join(audioDir, match);
  }

  return null;
}

async function uploadCountingAudio() {
  const audioDir = path.join(__dirname, '..', 'audios');
  const results = {
    success: [],
    failed: [],
    skipped: []
  };

  console.log('📂 Audio directory:', audioDir);
  console.log('🚀 Starting upload of counting audio (1-20)...\n');

  for (const [number, fileName] of Object.entries(numberMapping)) {
    const filePath = findAudioFile(audioDir, fileName);
    const publicId = `study-key/count-${number}`;

    if (filePath && fs.existsSync(filePath)) {
      try {
        console.log(`⬆️  Uploading: ${fileName} → ${publicId}`);
        await cloudinary.uploader.upload(filePath, {
          resource_type: 'video', // Use 'video' for audio files
          public_id: publicId,
          overwrite: true,
          format: 'mp3'
        });
        results.success.push(`${publicId}.mp3`);
        console.log(`   ✅ Success!\n`);
      } catch (error) {
        console.error(`   ❌ Failed: ${error.message}\n`);
        results.failed.push({ file: fileName, error: error.message });
      }
    } else {
      console.log(`   ⚠️  Not found: ${fileName}\n`);
      results.skipped.push(fileName);
    }

    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 300));
  }

  // Print summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 UPLOAD SUMMARY');
  console.log('='.repeat(50));
  console.log(`✅ Successful uploads: ${results.success.length}`);
  console.log(`❌ Failed uploads: ${results.failed.length}`);
  console.log(`⚠️  Skipped (not found): ${results.skipped.length}`);

  if (results.failed.length > 0) {
    console.log('\n❌ Failed files:');
    results.failed.forEach(({ file, error }) => {
      console.log(`   - ${file}: ${error}`);
    });
  }

  if (results.skipped.length > 0) {
    console.log('\n⚠️  Skipped files:');
    results.skipped.forEach(file => {
      console.log(`   - ${file}`);
    });
  }

  console.log('\n✨ Upload complete!');
}

// Run the upload
uploadCountingAudio().catch(console.error);

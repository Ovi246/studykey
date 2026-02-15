const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Configure Cloudinary from environment variables
cloudinary.config({
  cloud_name: process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.EXPO_PUBLIC_CLOUDINARY_API_KEY,
  api_secret: process.env.EXPO_PUBLIC_CLOUDINARY_API_SECRET
});

// Validate Cloudinary configuration
if (!process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    !process.env.EXPO_PUBLIC_CLOUDINARY_API_KEY ||
    !process.env.EXPO_PUBLIC_CLOUDINARY_API_SECRET) {
  console.error('❌ Error: Cloudinary credentials not found in .env file');
  console.error('📝 Please copy .env.example to .env and add your Cloudinary credentials');
  process.exit(1);
}

// Mapping of card ID to object name (from CSV data)
const objectMapping = {
  1: 'plane',
  2: 'train',
  3: 'bowl',
  4: 'book',
  5: 'toothbrush',
  6: 'hat',
  7: 'sunflower',
  8: 'crayon',
  9: 'cupcake',
  10: 'ice cream cone',
  11: 'balloon',
  12: 'cup',
  13: 'comb',
  14: 'shirt',
  15: 'soap',
  16: 'sock',
  17: 'soccer ball',
  18: 'bus',
  19: 'backpack',
  20: 'shoe'
};

// Special cases for files with unusual naming
const fileNameOverrides = {
  // Word audio overrides
  'cupcake.mp3': 'Cupcake. .mp3',
  'backpack.mp3': 'backpack, .mp3',

  // Sentence audio overrides
  's-sunflower.mp3': 's- Sunflower .mp3',
  's-crayon.mp3': 's- crayon.mp3',
  's-cupcake.mp3': 's- Cupcake. .mp3',
  's-cup.mp3': 's-cups.mp3',
  's-soccer ball.mp3': 's-soccerball.mp3',
  's-backpack.mp3': 's- backpack, .mp3',
};

// Function to find audio file (case-insensitive with overrides and fuzzy matching)
function findAudioFile(audioDir, fileName) {
  const files = fs.readdirSync(audioDir);

  // Check for override first
  const override = fileNameOverrides[fileName];
  if (override && files.includes(override)) {
    return path.join(audioDir, override);
  }

  const normalized = fileName.toLowerCase();

  // Try exact match first
  if (files.includes(fileName)) {
    return path.join(audioDir, fileName);
  }

  // Try case-insensitive match
  let match = files.find(f => f.toLowerCase() === normalized);
  if (match) {
    return path.join(audioDir, match);
  }

  // Fuzzy match: handle special characters, spaces, and case differences
  // Extract the base name without extension and "s-" prefix
  const baseSearch = fileName
    .replace(/^s-/i, '')
    .replace('.mp3', '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, ''); // Remove all special chars

  match = files.find(f => {
    const baseFile = f
      .replace(/^s-/i, '')
      .replace(/^p-/i, '')
      .replace('.mp3', '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    return baseFile === baseSearch && f.toLowerCase().endsWith('.mp3');
  });

  if (match) {
    return path.join(audioDir, match);
  }

  return null;
}

async function uploadNumbersAudio() {
  const audioDir = path.join(__dirname, '..', 'audios');
  const results = {
    success: [],
    failed: [],
    skipped: []
  };

  console.log('📂 Audio directory:', audioDir);
  console.log('🚀 Starting upload to Cloudinary...\n');

  for (const [cardId, objectName] of Object.entries(objectMapping)) {
    const id = parseInt(cardId);

    // Word audio (object name)
    const wordFileName = `${objectName}.mp3`;
    const wordFilePath = findAudioFile(audioDir, wordFileName);
    const wordPublicId = `study-key/numbers-objects_${id}_word`;

    // Sentence audio (s-{object name})
    const sentenceFileName = `s-${objectName}.mp3`;
    const sentenceFilePath = findAudioFile(audioDir, sentenceFileName);
    const sentencePublicId = `study-key/numbers-objects_${id}_sentence`;

    // Upload word audio
    if (wordFilePath && fs.existsSync(wordFilePath)) {
      try {
        console.log(`⬆️  Uploading: ${wordFileName} → ${wordPublicId}`);
        await cloudinary.uploader.upload(wordFilePath, {
          resource_type: 'video', // Use 'video' for audio files
          public_id: wordPublicId,
          overwrite: true,
          format: 'mp3'
        });
        results.success.push(`${wordPublicId}.mp3`);
        console.log(`   ✅ Success!\n`);
      } catch (error) {
        console.error(`   ❌ Failed: ${error.message}\n`);
        results.failed.push({ file: wordFileName, error: error.message });
      }
    } else {
      console.log(`   ⚠️  Not found: ${wordFileName}\n`);
      results.skipped.push(wordFileName);
    }

    // Upload sentence audio
    if (sentenceFilePath && fs.existsSync(sentenceFilePath)) {
      try {
        console.log(`⬆️  Uploading: ${sentenceFileName} → ${sentencePublicId}`);
        await cloudinary.uploader.upload(sentenceFilePath, {
          resource_type: 'video', // Use 'video' for audio files
          public_id: sentencePublicId,
          overwrite: true,
          format: 'mp3'
        });
        results.success.push(`${sentencePublicId}.mp3`);
        console.log(`   ✅ Success!\n`);
      } catch (error) {
        console.error(`   ❌ Failed: ${error.message}\n`);
        results.failed.push({ file: sentenceFileName, error: error.message });
      }
    } else {
      console.log(`   ⚠️  Not found: ${sentenceFileName}\n`);
      results.skipped.push(sentenceFileName);
    }

    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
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
uploadNumbersAudio().catch(console.error);

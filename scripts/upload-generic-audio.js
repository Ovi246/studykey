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

async function uploadGenericAudio() {
  const audioDir = path.join(__dirname, '..', 'audios');

  const audioFiles = [
    {
      localFile: 'sk-lets count 1_3.mp3',
      publicId: 'study-key/lets-count',
      description: "Let's count"
    },
    {
      localFile: 'sk-yay you got it 1_3.mp3',
      publicId: 'study-key/yay-you-got-it',
      description: 'Yay you got it!'
    }
  ];

  console.log('📂 Audio directory:', audioDir);
  console.log('🚀 Starting upload to Cloudinary...\n');

  let successCount = 0;
  let failCount = 0;

  for (const { localFile, publicId, description } of audioFiles) {
    const filePath = path.join(audioDir, localFile);

    if (!fs.existsSync(filePath)) {
      console.log(`⚠️  Not found: ${localFile}\n`);
      failCount++;
      continue;
    }

    try {
      console.log(`⬆️  Uploading: ${localFile} → ${publicId}`);
      console.log(`   📝 Description: "${description}"`);

      await cloudinary.uploader.upload(filePath, {
        resource_type: 'video', // Use 'video' for audio files
        public_id: publicId,
        overwrite: true,
        format: 'mp3'
      });

      successCount++;
      console.log(`   ✅ Success!\n`);
    } catch (error) {
      failCount++;
      console.error(`   ❌ Failed: ${error.message}\n`);
    }
  }

  console.log('='.repeat(50));
  console.log('📊 UPLOAD SUMMARY');
  console.log('='.repeat(50));
  console.log(`✅ Successful uploads: ${successCount}`);
  console.log(`❌ Failed uploads: ${failCount}`);
  console.log('\n✨ Upload complete!');
}

// Run the upload
uploadGenericAudio().catch(console.error);

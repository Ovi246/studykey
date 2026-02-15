const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.EXPO_PUBLIC_CLOUDINARY_API_KEY || process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.EXPO_PUBLIC_CLOUDINARY_API_SECRET || process.env.CLOUDINARY_API_SECRET
});

async function generateAudioMap() {
    console.log('🔄 Fetching audio files from Cloudinary...');

    // Array of types to check
    const typesToCheck = ['video', 'raw'];
    let allResources = [];

    for (const type of typesToCheck) {
        console.log(`\n🔎 Checking resource_type: ${type}...`);
        try {
            const result = await cloudinary.search
                .expression(`folder:studykey-audio/*`)
                .max_results(500)
                .execute();

            // If that fails or returns empty, try listing without expression if folder listing is weird
            // But search API is usually better. 
            // Let's try the direct list if search yields nothing or errors (search requires specific perm sometimes?)

            if (result.resources && result.resources.length > 0) {
                console.log(`✅ Found ${result.resources.length} files in ${type} search.`);
                allResources = [...allResources, ...result.resources];
            } else {
                // Fallback to basic list
                const listResult = await cloudinary.api.resources({
                    type: 'upload',
                    prefix: 'studykey-audio',
                    resource_type: type,
                    max_results: 500
                });
                if (listResult.resources && listResult.resources.length > 0) {
                    console.log(`✅ Found ${listResult.resources.length} files in ${type} list.`);
                    allResources = [...allResources, ...listResult.resources];
                } else {
                    console.log(`⚠️ No files found for ${type}.`);
                }
            }
        } catch (e) {
            console.log(`⚠️ Error checking ${type}: ${e.message}`);
        }
    }

    const resources = allResources;
    if (resources.length === 0) {
        console.log("❌ Still found 0 files. Let's try listing the root folder to see what IS there.");
        try {
            const rootResult = await cloudinary.api.resources({
                type: 'upload',
                resource_type: 'video',
                max_results: 20
            });
            console.log("Root folder sample (video):", rootResult.resources.map(r => r.public_id));
        } catch (e) { console.log("Root list error:", e.message); }
        return;
    }

    console.log(`✅ Found ${resources.length} files in total.`);

    const mapping = {};

    resources.forEach(res => {
        // public_id looks like "studykey-audio/2_utuqeq"
        // we want to map "2" -> "2_utuqeq" or "2.mp3" -> "2_utuqeq"

        const publicId = res.public_id; // e.g. "studykey-audio/2_utuqeq"
        const filename = publicId.split('/').pop(); // "2_utuqeq"

        // Assuming the file starts with the number/name we want (e.g. "2")
        // We'll strip the random suffix if it looks like "2_..."
        // Or if the user just uploaded "2", it will be "2"

        // Heuristic: Extract the base name before the first underscore (if distinct suffix) 
        // OR just map the expected cleaned name?

        // Let's try to identify the "key" from the filename.
        // If file is "2_utuqeq", key is "2".
        // If file is "apple_xyz", key is "apple".

        // Simple 1 to 1 map for now:
        // Key: The filename we WANT to use in code (e.g. "2.mp3")
        // Value: The ACTUAL public ID in Cloudinary (e.g. "studykey-audio/2_utuqeq")

        // We need a way to know what the "expected" name is. 
        // If the user uploaded "2.mp3" and it became "2_utuqeq", we match on "2".

        const match = filename.match(/^([^_]+)(_.*)?$/);
        if (match) {
            const baseName = match[1]; // "2"
            // We assume the code asks for "2.mp3"
            mapping[`${baseName}.mp3`] = filename;
            // Also add without extension support just in case
            mapping[`${baseName}`] = filename;

            console.log(`🗺️  Mapped: ${baseName}.mp3 -> ${filename}`);
            console.log(`🔗 Actual URL: ${res.secure_url}`);
        }
    });

    const outputPath = path.join(__dirname, '../data/cloudinaryAudioMap.json');
    fs.writeFileSync(outputPath, JSON.stringify(mapping, null, 2));
    console.log(`\n💾 Saved mapping to ${outputPath}`);

    // Now explain how to use it
    console.log('\n👉 Update your audioAssets.ts to import this JSON and use it in getAudioAsset.');

}

generateAudioMap().catch(error => {
    console.error('❌ Error executing script:', error);
});

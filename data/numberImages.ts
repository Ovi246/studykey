// Number Objects Image Resolver
// Maps object names from the numbers-objects category to their image assets

import { ImageSourcePropType } from 'react-native';

// Image mapping for number objects
// These should match the object names from your numbers CSV data
// Images should be placed in assets/numbers/ folder

// Fallback placeholder - you can replace with a generic image
const PLACEHOLDER_IMAGE = require('../assets/images/favicon.webp');

// Define image mappings for number objects (1-20)
// The key is the object name from your CSV (front.text), normalized to lowercase
const NUMBER_OBJECT_IMAGES: Record<string, ImageSourcePropType | ImageSourcePropType[] | { source: ImageSourcePropType, scale?: number }[]> = {
    // manual entries for objects with multiple variations
    'bowl': [
        { source: require('../assets/numbers/bowl-0.png'), scale: 1 },
        { source: require('../assets/numbers/bowl-2.png'), scale: 1 },
        { source: require('../assets/numbers/bowl-3.png'), scale: 1.4 }, // Fix small size


    ],
    'plane': [
        { source: require('../assets/numbers/plane-0.png'), scale: 1 },
    ],
    'train': [
        { source: require('../assets/numbers/train-0.png'), scale: 1 },
        { source: require('../assets/numbers/train-1.png'), scale: 1 },
    ]
    // You will add entries like:
    // 'plane': require('../assets/numbers/plane.png'),
    // 'train': require('../assets/numbers/train.png'),
    // 'toothbrush': require('../assets/numbers/toothbrush.png'),
    // etc.
};

/**
 * Resolves an object name to its corresponding image asset
 * @param objectName - The name of the object (e.g., "Plane", "Train", "Toothbrush")
 * @returns The image source for the object (or array of sources)
 */
export const resolveNumberImage = (objectName: string): ImageSourcePropType | ImageSourcePropType[] | { source: ImageSourcePropType, scale?: number }[] => {
    // Normalize to lowercase for matching
    const normalizedName = objectName.toLowerCase().trim();

    // Check if we have a specific image for this object
    if (NUMBER_OBJECT_IMAGES[normalizedName]) {
        return NUMBER_OBJECT_IMAGES[normalizedName];
    }

    // Try some common variations
    const variations = [
        normalizedName,
        normalizedName.replace(/s$/, ''),  // Remove trailing 's' (e.g., "planes" -> "plane")
        normalizedName.replace(/ /g, '_'), // Replace spaces with underscores
        normalizedName.replace(/ /g, '-'), // Replace spaces with hyphens
    ];

    for (const variation of variations) {
        if (NUMBER_OBJECT_IMAGES[variation]) {
            return NUMBER_OBJECT_IMAGES[variation];
        }
    }

    console.log(`⚠️ No image found for number object: "${objectName}", using placeholder`);
    return PLACEHOLDER_IMAGE;
};

/**
 * Register a number object image at runtime
 * Useful for dynamic image loading
 */
export const registerNumberImage = (objectName: string, imageSource: ImageSourcePropType | ImageSourcePropType[] | { source: ImageSourcePropType, scale?: number }[]) => {
    NUMBER_OBJECT_IMAGES[objectName.toLowerCase().trim()] = imageSource;
};

/**
 * Get all registered number object images
 */
export const getRegisteredNumberImages = () => {
    return { ...NUMBER_OBJECT_IMAGES };
};

// Export default function for convenience
export default resolveNumberImage;

/*
 * =========================================
 * HOW TO ADD YOUR NUMBER OBJECT IMAGES:
 * =========================================
 * 
 * 1. Place your images in: assets/numbers/
 *    Example: assets/numbers/plane.png
 *             assets/numbers/train.png
 *             assets/numbers/toothbrush.png
 * 
 * 2. Update NUMBER_OBJECT_IMAGES above:
 * 
 *    const NUMBER_OBJECT_IMAGES: Record<string, ImageSourcePropType> = {
 *      'plane': require('../assets/numbers/plane.png'),
 *      'train': require('../assets/numbers/train.png'),
 *      'car': require('../assets/numbers/car.png'),
 *      'bus': require('../assets/numbers/bus.png'),
 *      'toothbrush': require('../assets/numbers/toothbrush.png'),
 *      'apple': require('../assets/numbers/apple.png'),
 *      'ball': require('../assets/numbers/ball.png'),
 *      'star': require('../assets/numbers/star.png'),
 *      'flower': require('../assets/numbers/flower.png'),
 *      'book': require('../assets/numbers/book.png'),
 *      // ... add all 20 objects
 *    };
 * 
 * 3. The objectName in your CSV should match the keys above
 *    (case-insensitive, trimmed)
 */

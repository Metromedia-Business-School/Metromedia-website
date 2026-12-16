import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.VITE_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const IMAGES_DIR = path.join(__dirname, '../src/assets/images');
const CLOUDINARY_FOLDER = 'mmbs';

// Mapping of filenames to desired public IDs (matching our cloudinary.ts)
const imageMapping = {
  "logo.webp": "logo",
  "hero-bg.webp": "hero-bg",
  "cta-bg.webp": "cta-bg",
  "about-image.webp": "about-image",
  "aboutmmbs-image.webp": "aboutmmbs-image",
  "stylish-businessman-office.webp": "stylish-businessman-office",
  "event-1.webp": "event-1",
  "event-2.webp": "event-2",
  "Ademola adeniyi.webp": "Ademola_adeniyi",
  "Dr. A. Adedoyin Talabi.webp": "Dr_A_Adedoyin_Talabi",
  "Hon. Dr. Kehinde Sogunle FCA.webp": "Hon_Dr_Kehinde_Sogunle_FCA",
  "Kehinde adebayo.webp": "Kehinde_adebayo",
  "Mr Chris Adeniyi.webp": "Mr_Chris_Adeniyi",
  "Rev. Adefisayo Awogbade, M.Sc., FCTI, FCA.webp": "Rev_Adefisayo_Awogbade",
};

async function uploadImages() {
  console.log('Starting Cloudinary upload...');

  if (!process.env.VITE_CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    console.error('Error: Cloudinary credentials missing in .env');
    return;
  }

  const files = fs.readdirSync(IMAGES_DIR);

  for (const file of files) {
    const filePath = path.join(IMAGES_DIR, file);
    
    // Skip if it's a directory
    if (fs.statSync(filePath).isDirectory()) continue;
    
    // Only upload common image formats
    if (!file.match(/\.(webp|jpg|jpeg|png|svg)$/i)) continue;

    // Use path.parse to get the name without extension (handles multiple dots correctly)
    const fileNameWithoutExt = path.parse(file).name.trim();
    
    // Check mapping first, then fallback to normalized filename
    let publicId = imageMapping[file] || 
                   imageMapping[file.trim()] ||
                   imageMapping[fileNameWithoutExt + '.webp'] || 
                   imageMapping[fileNameWithoutExt + '.jpg'] || 
                   fileNameWithoutExt.replace(/\s+/g, '_').replace(/\./g, '_');
    
    try {
      console.log(`Uploading ${file} as ${CLOUDINARY_FOLDER}/${publicId}...`);
      const result = await cloudinary.uploader.upload(filePath, {
        folder: CLOUDINARY_FOLDER,
        public_id: publicId,
        overwrite: true,
        resource_type: 'image',
      });
      console.log(`Successfully uploaded: ${result.secure_url}`);
    } catch (error) {
      console.error(`Failed to upload ${file}:`, error.message);
    }
  }

  console.log('Upload process completed.');
}

uploadImages();

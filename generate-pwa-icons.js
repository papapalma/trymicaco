/**
 * PWA Icon Generator
 * 
 * This script generates all required PWA icons from the micaco-mark.svg logo
 * Run: node generate-pwa-icons.js
 */

import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Icon sizes required for PWA
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

// Paths
const inputSvg = path.join(__dirname, 'public', 'micaco-mark.svg');
const outputDir = path.join(__dirname, 'public', 'icons');

// Create icons directory if it doesn't exist
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
  console.log('✅ Created icons directory');
}

// Check if input SVG exists
if (!fs.existsSync(inputSvg)) {
  console.error('❌ Error: micaco-mark.svg not found in public folder');
  console.log('Please ensure micaco-mark.svg exists or provide a different source image');
  process.exit(1);
}

console.log('🎨 Generating PWA icons from micaco-mark.svg...\n');

// Generate icons for each size
async function generateIcons() {
  for (const size of sizes) {
    const outputPath = path.join(outputDir, `icon-${size}x${size}.png`);
    
    try {
      await sharp(inputSvg)
        .resize(size, size, {
          fit: 'contain',
          background: { r: 255, g: 255, b: 255, alpha: 0 } // Transparent background
        })
        .png()
        .toFile(outputPath);
      
      console.log(`✅ Generated icon-${size}x${size}.png`);
    } catch (error) {
      console.error(`❌ Error generating ${size}x${size} icon:`, error.message);
    }
  }
  
  console.log('\n🎉 All PWA icons generated successfully!');
  console.log(`📁 Icons saved to: ${outputDir}`);
  console.log('\n📱 Your PWA is now ready to install!');
  console.log('Next steps:');
  console.log('  1. Run: npm run build');
  console.log('  2. Run: npm run preview');
  console.log('  3. Open in Chrome/Edge and click the install icon');
}

generateIcons().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});

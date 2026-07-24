import sharp from 'sharp';
import fs from 'fs';

async function convert() {
  try {
    const svgBuffer = fs.readFileSync('assets/icon.svg');
    await sharp(svgBuffer)
      .resize(1024, 1024)
      .png()
      .toFile('assets/icon.png');
    
    // Copy icon to other asset slots to ensure consistent generation
    fs.copyFileSync('assets/icon.png', 'assets/icon-only.png');
    fs.copyFileSync('assets/icon.png', 'assets/icon-foreground.png');
    fs.copyFileSync('assets/icon.png', 'assets/splash.png');
    fs.copyFileSync('assets/icon.png', 'assets/splash-dark.png');
    
    console.log('Successfully converted SVG to PNG and updated assets folder.');
  } catch (error) {
    console.error('Error converting SVG to PNG:', error);
  }
}

convert();

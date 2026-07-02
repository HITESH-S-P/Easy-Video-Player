const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const sourcePath = 'C:\\Users\\hites\\.gemini\\antigravity-ide\\brain\\9e8248d0-e733-4284-8172-6097997d6e2d\\extension_icon_1782934324112.png';
const destPath = path.join(__dirname, 'icon.png');

// Screenshot Paths
const sourceHudScreenshot = 'C:\\Users\\hites\\.gemini\\antigravity-ide\\brain\\9e8248d0-e733-4284-8172-6097997d6e2d\\hud_overlay_screenshot_1782934679091.png';
const sourcePopupScreenshot = 'C:\\Users\\hites\\.gemini\\antigravity-ide\\brain\\9e8248d0-e733-4284-8172-6097997d6e2d\\popup_hud_screenshot_1782934694129.png';

const imagesDir = path.join(__dirname, 'images');

try {
  // Ensure the images directory exists
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
    console.log('✅ Created images directory for screenshots');
  }

  // 1. Copy the source high-res icon image
  if (fs.existsSync(sourcePath)) {
    fs.copyFileSync(sourcePath, destPath);
    console.log('✅ Successfully copied high-res premium icon to icon.png');

    // Use PowerShell to resize the image to required dimensions (16, 48, 128)
    console.log('⏳ Resizing icons using PowerShell System.Drawing...');
    const psCommand = `
      Add-Type -AssemblyName System.Drawing;
      function ResizeImage($src, $dst, $size) {
        $img = [System.Drawing.Image]::FromFile($src);
        $bmp = New-Object System.Drawing.Bitmap $size, $size;
        $g = [System.Drawing.Graphics]::FromImage($bmp);
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias;
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic;
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality;
        $g.DrawImage($img, 0, 0, $size, $size);
        $bmp.Save($dst, [System.Drawing.Imaging.ImageFormat]::Png);
        $g.Dispose(); $bmp.Dispose(); $img.Dispose();
      };
      ResizeImage "${destPath.replace(/\\/g, '\\\\')}" "${path.join(__dirname, 'icon16.png').replace(/\\/g, '\\\\')}" 16;
      ResizeImage "${destPath.replace(/\\/g, '\\\\')}" "${path.join(__dirname, 'icon48.png').replace(/\\/g, '\\\\')}" 48;
      ResizeImage "${destPath.replace(/\\/g, '\\\\')}" "${path.join(__dirname, 'icon128.png').replace(/\\/g, '\\\\')}" 128;
    `;
    
    execSync(`powershell -Command "${psCommand.replace(/\n/g, ' ')}"`, { stdio: 'inherit' });
    console.log('✅ Successfully created resized versions: icon16.png, icon48.png, and icon128.png');
  } else {
    console.error('❌ Source premium icon not found at:', sourcePath);
  }

  // 2. Copy the HUD and Popup screenshots
  if (fs.existsSync(sourceHudScreenshot)) {
    fs.copyFileSync(sourceHudScreenshot, path.join(imagesDir, 'hud_screenshot.png'));
    console.log('✅ Successfully copied HUD overlay mockup screenshot');
  } else {
    console.warn('⚠️ Source HUD screenshot not found at:', sourceHudScreenshot);
  }

  if (fs.existsSync(sourcePopupScreenshot)) {
    fs.copyFileSync(sourcePopupScreenshot, path.join(imagesDir, 'popup_screenshot.png'));
    console.log('✅ Successfully copied popup mockup screenshot');
  } else {
    console.warn('⚠️ Source Popup screenshot not found at:', sourcePopupScreenshot);
  }

  // 3. Update manifest.json with the generated icons
  const manifestPath = path.join(__dirname, 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    
    manifest.icons = {
      "16": "icon16.png",
      "48": "icon48.png",
      "128": "icon128.png"
    };

    manifest.action = {
      "default_popup": "popup.html",
      "default_icon": {
        "16": "icon16.png",
        "48": "icon48.png",
        "128": "icon128.png"
      }
    };

    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
    console.log('✅ Updated manifest.json with all icon assets');
  }
} catch (err) {
  console.error('❌ Error executing apply_icon:', err.message);
}

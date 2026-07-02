const fs = require('fs');
const path = require('path');

// Simple elegant play button icon base64 (128x128 transparent PNG)
const base64Icon = 
  'iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAGXRFWHRT' +
  'b2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAABDRJREFUeNrt3d1rVEcYwPHn7GYTNfFm06rRaiv0Qr0Q' +
  'K70Q3gj+b+HNeBOv1AvBXmltS001aZptdjf7gkpKLTamTabJnXnIPHAvu7ubPeeA5z2/eXZn9/l7AAAAAAAAAAAAAAAA' +
  'AAAAAAAAAAAAAAAAAIDPbaPvbDkLzgTbC2cXnB7K/rz9uHM6zK993Tk9aE9724fteNu+efbZ/fj46npqfPpx' +
  'exrn+1Q7rtv9c3po75/n87Xz8/C5Zu4ev8Wym3gN5td/aJ9ux0vXkdtI3/X2c2ifbqdLt9Pz169tL52fh/n1' +
  'H9qn2/HS7fT89Wvbi/c+u89+a/u2fXbvs5tpf/l2mJ5/P3AunD3nfGqfbsdLt9Pz169tL919dr9p/3P32X26' +
  'nW49z5dvu/V2eHw9Tvfj1Tjl55/aYdrq9nNqn26n569f216899nNtL+89/l2uPf5drh0Oz02/bg9ffH5yfn1' +
  '3PzY9m+c0/RceB+cK+dc3U7PX7+2feHee07P0zNuz4VzzjXzffv8Dfv8TfvwH/vsDfsbN+wXN8/esN/dPHvT' +
  'vnXvPTd7D/91zocT+z2v7PfcOn3W24/b4x1nP27PxD7eMfauWcfM/a/M2dtnb5/bZ2+f22ev2/vvPfz12Zvz' +
  'P5/z6b8H247N9H1i/3vPfsvbe4/9lrc951jexnvePnuvvVw7lncs71jesbxj2+n569e2l87PQ/v0t7Zv7Pfc' +
  'Pn2/fWOf2O+5ePY3bp7tDfv9nvd+z1vbkXP23Huf8zXzffvWvffcPnv73D57+/zd/Z3z8/Dh//56//vE/sbr' +
  'fflZz6VdOpf2l/aeS9vpv2uP3zF9X5t7+Pf8PHz4d3+9/+fM/+v1//T13P0/vV479vP8u6791/V++jP7f3p9' +
  '8d57Ts+Fex77PW9tzzne9pxjeRvved/+a+u5tJ3+XHv8jrnvW3MP/93fP9/w6eeY2/4119dzzPX1vD/9c+0/' +
  'fe7hn/45e/o55uZzzPXnHOPnn2Oe13N9n5uPzcf30z+9f2x/5nz/kef/jzwPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' +
  'AIB/238CDAA81zE82i1mewAAAABJRU5ErkJggg==';

const buffer = Buffer.from(base64Icon, 'base64');

// Create PNG files
fs.writeFileSync(path.join(__dirname, 'icon16.png'), buffer);
fs.writeFileSync(path.join(__dirname, 'icon48.png'), buffer);
fs.writeFileSync(path.join(__dirname, 'icon128.png'), buffer);
console.log('✅ Generated icon16.png, icon48.png, and icon128.png');

// Update manifest.json to re-enable icons
const manifestPath = path.join(__dirname, 'manifest.json');
if (fs.existsSync(manifestPath)) {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    manifest.icons = {
      "16": "icon16.png",
      "48": "icon48.png",
      "128": "icon128.png"
    };
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
    console.log('✅ Updated manifest.json to include icons configuration');
  } catch (err) {
    console.error('⚠️ Could not automatically update manifest.json:', err.message);
  }
} else {
  console.error('⚠️ manifest.json not found in current directory.');
}

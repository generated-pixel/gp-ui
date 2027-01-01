const { execSync } = require('child_process');
const path = require('path');

console.log('⚡ Building @generatedpixel/gp-ui-icons (@angular/build:library)...');

try {
  execSync('npx ng build gp-ui-icons', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
  console.log('✅ gp-ui-icons built successfully.');
} catch (err) {
  console.error('❌ gp-ui-icons build failed:', err);
  process.exit(1);
}

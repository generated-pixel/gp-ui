const { execSync } = require('child_process');
const path = require('path');

console.log('?? Starting Full gp-ui Monorepo Build...');

try {
  console.log('1/7 Building Themes...');
  execSync('node tools/build-theme.js', { stdio: 'inherit', cwd: path.join(__dirname, '..') });

  console.log('2/7 Building gp-css Utility Engine...');
  execSync('node tools/build-css.js', { stdio: 'inherit', cwd: path.join(__dirname, '..') });

  console.log('3/7 Building Icons...');
  execSync('node tools/build-icons.js', { stdio: 'inherit', cwd: path.join(__dirname, '..') });

  console.log('4/7 Building Core Component Library (@angular/build:library)...');
  execSync('npx ng build gp-ui', { stdio: 'inherit', cwd: path.join(__dirname, '..') });

  console.log('5/7 Building gp-grid Package (@angular/build:library)...');
  execSync('npx ng build gp-grid', { stdio: 'inherit', cwd: path.join(__dirname, '..') });

  console.log('6/7 Building gp-rules Library (@angular/build:library)...');
  execSync('npx ng build gp-rules', { stdio: 'inherit', cwd: path.join(__dirname, '..') });

  console.log('7/7 Building Demo Application (ng build gp-ui-demo)...');
  execSync('npx ng build gp-ui-demo', { stdio: 'inherit', cwd: path.join(__dirname, '..') });

  console.log('✅ All packages and demo app built successfully!');
} catch (err) {
  console.error('? Build failed:', err);
  process.exit(1);
}

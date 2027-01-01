const { execSync } = require('child_process');
const path = require('path');

console.log('🚀 Starting Full gp-ui Monorepo Build...');

const rootDir = path.join(__dirname, '..');

try {
  console.log('1/8 Building Themes...');
  execSync('node tools/build-theme.js', { stdio: 'inherit', cwd: rootDir });

  console.log('2/8 Building gp-css Utility Engine...');
  execSync('node tools/build-css.js', { stdio: 'inherit', cwd: rootDir });

  console.log('3/8 Building Icons (@angular/build:library)...');
  execSync('node tools/build-icons.js', { stdio: 'inherit', cwd: rootDir });

  console.log('4/8 Building Core Component Library (@angular/build:library)...');
  execSync('npx ng build gp-ui', { stdio: 'inherit', cwd: rootDir });

  console.log('5/8 Building gp-grid Package (@angular/build:library)...');
  execSync('npx ng build gp-grid', { stdio: 'inherit', cwd: rootDir });

  console.log('6/8 Building gp-rules Library (@angular/build:library)...');
  execSync('npx ng build gp-rules', { stdio: 'inherit', cwd: rootDir });

  console.log('7/8 Building gp-analytics Library (@angular/build:library)...');
  execSync('npx ng build gp-analytics', { stdio: 'inherit', cwd: rootDir });

  console.log('8/8 Regenerating Demo gp-css & Building Demo Application (ng build gp-ui-demo)...');
  execSync('node packages/gp-css/bin/gp-css.js build --minify', { stdio: 'inherit', cwd: rootDir });
  execSync('npx ng build gp-ui-demo', { stdio: 'inherit', cwd: rootDir });

  console.log('✅ All 7 packages and demo app built successfully!');
} catch (err) {
  console.error('❌ Build failed:', err);
  process.exit(1);
}

const { execSync } = require('child_process');
const path = require('path');

console.log('🚀 Starting Full gp-ui Monorepo Build...');

const rootDir = path.join(__dirname, '..');

try {
  console.log('1/9 Building Themes...');
  execSync('node tools/build-theme.js', { stdio: 'inherit', cwd: rootDir });

  console.log('2/9 Building gp-css Utility Engine...');
  execSync('node tools/build-css.js', { stdio: 'inherit', cwd: rootDir });

  console.log('3/9 Building Icons (@angular/build:library)...');
  execSync('node tools/build-icons.js', { stdio: 'inherit', cwd: rootDir });

  console.log('4/9 Building Core Component Library (@angular/build:library)...');
  execSync('npx ng build gp-ui', { stdio: 'inherit', cwd: rootDir });

  console.log('5/9 Building gp-grid Package (@angular/build:library)...');
  execSync('npx ng build gp-grid', { stdio: 'inherit', cwd: rootDir });

  console.log('6/9 Building gp-rules Library (@angular/build:library)...');
  execSync('npx ng build gp-rules', { stdio: 'inherit', cwd: rootDir });

  console.log('7/9 Building gp-analytics Library (@angular/build:library)...');
  execSync('npx ng build gp-analytics', { stdio: 'inherit', cwd: rootDir });

  console.log('8/9 Building gp-a11y Library (@angular/build:library)...');
  execSync('npx ng build gp-a11y', { stdio: 'inherit', cwd: rootDir });

  console.log('9/9 Regenerating Sitemap & Demo gp-css, and Building Demo Application (ng build gp-ui-demo)...');
  execSync('node tools/generate-sitemap.js', { stdio: 'inherit', cwd: rootDir });
  execSync('node packages/gp-css/bin/gp-css.js build --minify', { stdio: 'inherit', cwd: rootDir });
  execSync('npx ng build gp-ui-demo', { stdio: 'inherit', cwd: rootDir });

  console.log('✅ All 8 packages and demo app built successfully!');
} catch (err) {
  console.error('❌ Build failed:', err);
  process.exit(1);
}

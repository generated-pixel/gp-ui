const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 Running gp-ui architectural linter...');

const libDir = path.join(__dirname, '../packages/gp-ui/src/lib');
let errors = 0;

function checkFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      checkFiles(fullPath);
    } else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts') && !entry.name.endsWith('.stories.ts')) {
      const content = fs.readFileSync(fullPath, 'utf8');

      // Skip base directive classes (which are abstract @Directive rather than @Component)
      if (entry.name.startsWith('gp-base') || entry.name.startsWith('gp-editable-base')) {
        continue;
      }

      if (content.includes('@Component(')) {
        // Rule 1: Must be standalone (Angular 19+ defaults to standalone: true; forbid standalone: false)
        if (/standalone:\s*false/.test(content)) {
          console.error(`❌ [Lint Error] Component must be standalone (do not set standalone: false): ${fullPath}`);
          errors++;
        }
        // Rule 2: Must use OnPush ChangeDetection
        if (!content.includes('ChangeDetectionStrategy.OnPush')) {
          console.error(`❌ [Lint Error] Component must use ChangeDetectionStrategy.OnPush: ${fullPath}`);
          errors++;
        }
        // Rule 3: Must not import from third-party component libraries
        if (content.includes('primeng') || content.includes('@angular/material')) {
          console.error(`❌ [Lint Error] Component must not depend on third-party UI libraries: ${fullPath}`);
          errors++;
        }
        // Rule 4: Use modern Angular signal APIs and host metadata instead of legacy decorators
        if (/@(Input|Output|ViewChild|ViewChildren|ContentChild|ContentChildren|HostListener|HostBinding)\(/.test(content)) {
          console.error(`❌ [Lint Error] Use signal APIs (input/output/viewChild/contentChild) and host metadata instead of legacy decorators: ${fullPath}`);
          errors++;
        }
      }
    }
  }
}

checkFiles(path.join(__dirname, '../packages/gp-ui/src/lib'));
if (fs.existsSync(path.join(__dirname, '../packages/gp-grid/src/lib'))) {
  checkFiles(path.join(__dirname, '../packages/gp-grid/src/lib'));
}
if (fs.existsSync(path.join(__dirname, '../packages/gp-rules/src/lib'))) {
  checkFiles(path.join(__dirname, '../packages/gp-rules/src/lib'));
}
if (fs.existsSync(path.join(__dirname, '../packages/gp-analytics/src/lib'))) {
  checkFiles(path.join(__dirname, '../packages/gp-analytics/src/lib'));
}
if (fs.existsSync(path.join(__dirname, '../packages/gp-a11y/src/lib'))) {
  checkFiles(path.join(__dirname, '../packages/gp-a11y/src/lib'));
}
if (fs.existsSync(path.join(__dirname, '../packages/gp-ui-icons/src'))) {
  checkFiles(path.join(__dirname, '../packages/gp-ui-icons/src'));
}

// Rule 5: Verify theme tokens manifest is present for gp-css / tooling sync
const manifestPath = path.join(__dirname, '../packages/gp-ui-theme/src/tokens-manifest.json');
if (!fs.existsSync(manifestPath)) {
  console.error(`❌ [Lint Error] Missing theme tokens manifest: ${manifestPath}`);
  errors++;
}

const architecturePassed = errors === 0;
if (architecturePassed) {
  console.log('✅ All components pass architectural lint rules (standalone, OnPush, no 3rd-party dependencies)!');
} else {
  console.error(`❌ Lint failed with ${errors} error(s).`);
}

console.log('🔍 Running ESLint...');
let eslintPassed = true;
try {
  execSync('npx eslint .', {
    cwd: path.join(__dirname, '..'),
    stdio: 'inherit'
  });
} catch {
  eslintPassed = false;
}

if (!architecturePassed || !eslintPassed) {
  process.exit(1);
}

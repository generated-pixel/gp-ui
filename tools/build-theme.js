const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const rootDir = path.join(__dirname, '..');
const srcDir = path.join(rootDir, 'packages/gp-ui-theme/src');
const srcThemesDir = path.join(srcDir, 'themes');
const distDir = path.join(rootDir, 'dist/packages/gp-ui-theme');
const distThemesDir = path.join(distDir, 'src/themes');
const tempGenDir = path.join(rootDir, 'dist/.theme-gen');

console.log('🎨 Compiling gp-ui-theme package and generating theme stylesheets from TypeScript tokens...');

if (!fs.existsSync(srcThemesDir)) {
  fs.mkdirSync(srcThemesDir, { recursive: true });
}
if (!fs.existsSync(distThemesDir)) {
  fs.mkdirSync(distThemesDir, { recursive: true });
}

// Step 1: Compile token modules to CommonJS in a temporary folder so static CSS stays 100% in sync with TS tokens
try {
  fs.rmSync(tempGenDir, { recursive: true, force: true });
  const program = ts.createProgram(
    [
      path.join(srcDir, 'tokens/presets.ts'),
      path.join(srcDir, 'tokens/compiler.ts')
    ],
    {
      module: ts.ModuleKind.CommonJS,
      moduleResolution: ts.ModuleResolutionKind.Node10,
      target: ts.ScriptTarget.ES2022,
      skipLibCheck: true,
      esModuleInterop: true,
      outDir: tempGenDir
    }
  );
  program.emit();

  const { builtInThemes } = require(path.join(tempGenDir, 'presets.js'));
  const { themeToCss } = require(path.join(tempGenDir, 'compiler.js'));

  const imports = [];
  for (const theme of builtInThemes) {
    const css = themeToCss(theme, { includeComponentTokens: false });
    const cssFile = `${theme.id}.css`;
    fs.writeFileSync(path.join(srcThemesDir, cssFile), css, 'utf8');
    imports.push(`@import './${cssFile}';`);
  }

  const allCss = `/**\n * gp-ui All Themes Aggregator\n * Auto-generated from TypeScript Design Tokens (${builtInThemes.length} built-in themes)\n */\n${imports.join('\n')}\n`;
  fs.writeFileSync(path.join(srcThemesDir, 'all.css'), allCss, 'utf8');
  console.log(`  ✓ Generated ${builtInThemes.length} theme CSS files + all.css from TS tokens.`);
} finally {
  fs.rmSync(tempGenDir, { recursive: true, force: true });
}

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

copyDir(srcDir, path.join(distDir, 'src'));
fs.copyFileSync(path.join(rootDir, 'packages/gp-ui-theme/package.json'), path.join(distDir, 'package.json'));
const readmePath = path.join(rootDir, 'packages/gp-ui-theme/README.md');
if (fs.existsSync(readmePath)) {
  fs.copyFileSync(readmePath, path.join(distDir, 'README.md'));
}

console.log('✅ gp-ui-theme package compiled and built successfully.');

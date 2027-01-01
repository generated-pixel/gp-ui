const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const rootDir = path.join(__dirname, '..');
const srcDir = path.join(rootDir, 'packages/gp-ui-theme/src');
const srcThemesDir = path.join(srcDir, 'themes');
const distDir = path.join(rootDir, 'dist/packages/gp-ui-theme');
const distThemesDir = path.join(distDir, 'src/themes');
const tempGenDir = path.join(rootDir, 'dist/.theme-gen');

console.log('🎨 Compiling gp-ui-theme v1.3.0 package and generating delta theme stylesheets...');

if (!fs.existsSync(srcThemesDir)) {
  fs.mkdirSync(srcThemesDir, { recursive: true });
}
if (!fs.existsSync(distThemesDir)) {
  fs.mkdirSync(distThemesDir, { recursive: true });
}

// Step 1: Compile token modules to CommonJS in a temporary folder so static CSS & manifest stay 100% in sync with TS tokens
try {
  fs.rmSync(tempGenDir, { recursive: true, force: true });
  const program = ts.createProgram(
    [
      path.join(srcDir, 'tokens/schema.ts'),
      path.join(srcDir, 'tokens/presets.ts'),
      path.join(srcDir, 'tokens/core-themes.ts'),
      path.join(srcDir, 'tokens/delta-compiler.ts')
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

  const { GP_CANONICAL_TOKENS } = require(path.join(tempGenDir, 'schema.js'));
  const { builtInThemes } = require(path.join(tempGenDir, 'presets.js'));
  const { coreDeltaThemes } = require(path.join(tempGenDir, 'core-themes.js'));
  const { deltaThemeToCss, deltaThemeFromLegacy } = require(path.join(tempGenDir, 'delta-compiler.js'));

  const coreMap = new Map(coreDeltaThemes.map((t) => [t.id, t]));
  const writtenIds = new Set();
  const coreImports = [];
  const allImports = [];

  // 1a. Emit curated core delta themes (~1-2 KB each)
  for (const delta of coreDeltaThemes) {
    const css = deltaThemeToCss(delta);
    const cssFile = `${delta.id}.css`;
    fs.writeFileSync(path.join(srcThemesDir, cssFile), css, 'utf8');
    writtenIds.add(delta.id);
    coreImports.push(`@import './${cssFile}';`);
    allImports.push(`@import './${cssFile}';`);
  }

  // 1b. Emit extended presets as compact delta CSS (~1 KB each)
  for (const legacy of builtInThemes) {
    if (writtenIds.has(legacy.id)) {
      continue;
    }
    const delta = coreMap.get(legacy.id) || deltaThemeFromLegacy(legacy, 'extended');
    const css = deltaThemeToCss(delta);
    const cssFile = `${delta.id}.css`;
    fs.writeFileSync(path.join(srcThemesDir, cssFile), css, 'utf8');
    writtenIds.add(delta.id);
    allImports.push(`@import './${cssFile}';`);
  }

  const coreCss = `/**\n * gp-ui Core Themes Aggregator (${coreDeltaThemes.length} curated core themes)\n * Auto-generated delta CSS from TypeScript tokens.\n */\n${coreImports.join('\n')}\n`;
  fs.writeFileSync(path.join(srcThemesDir, 'core.css'), coreCss, 'utf8');

  const allCss = `/**\n * gp-ui All Themes Aggregator (${writtenIds.size} built-in delta themes)\n * Auto-generated delta CSS from TypeScript tokens.\n */\n${allImports.join('\n')}\n`;
  fs.writeFileSync(path.join(srcThemesDir, 'all.css'), allCss, 'utf8');

  // 1c. Emit canonical token manifest JSON for @generatedpixel/gp-css & external tooling
  fs.writeFileSync(
    path.join(srcDir, 'tokens-manifest.json'),
    JSON.stringify(GP_CANONICAL_TOKENS, null, 2) + '\n',
    'utf8'
  );

  console.log(`  ✓ Generated ${writtenIds.size} delta theme CSS files (~1-2 KB each), core.css, all.css & tokens-manifest.json.`);
} finally {
  fs.rmSync(tempGenDir, { recursive: true, force: true });
}

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.endsWith('.spec.ts')) {
      continue;
    }
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Step 2: Compile ESM .js and .d.ts artifacts into dist/packages/gp-ui-theme/dist/
const esmDistDir = path.join(distDir, 'dist');
fs.rmSync(esmDistDir, { recursive: true, force: true });
const esmProgram = ts.createProgram(
  [
    path.join(srcDir, 'index.ts'),
    path.join(srcDir, 'tokens/index.ts'),
    path.join(srcDir, 'tokens/schema.ts')
  ],
  {
    module: ts.ModuleKind.ES2022,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    declaration: true,
    skipLibCheck: true,
    esModuleInterop: true,
    outDir: esmDistDir
  }
);
esmProgram.emit();

copyDir(srcDir, path.join(distDir, 'src'));
fs.copyFileSync(path.join(rootDir, 'packages/gp-ui-theme/package.json'), path.join(distDir, 'package.json'));
const readmePath = path.join(rootDir, 'packages/gp-ui-theme/README.md');
if (fs.existsSync(readmePath)) {
  fs.copyFileSync(readmePath, path.join(distDir, 'README.md'));
}

console.log('✅ gp-ui-theme package compiled and built successfully.');

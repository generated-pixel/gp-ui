import assert from 'node:assert';
import { scanContent } from '../dist/compiler/scanner.js';
import { GpCssGenerator } from '../dist/compiler/generator.js';
import { compile } from '../dist/compiler/index.js';
import { processDirectives } from '../dist/compiler/directives.js';
import { defaultTokens } from '../dist/tokens/default-tokens.js';
import { definePlugin } from '../dist/compiler/plugins.js';
import { gpCssPostcssPlugin } from '../dist/plugins/postcss.js';
import { gpCssVitePlugin } from '../dist/plugins/vite.js';
import { gpCssEsbuildPlugin } from '../dist/plugins/angular-esbuild.js';
import { fromGpThemeManifest } from '../dist/plugins/theme-manifest.js';
import { exportGpCssMetadata } from '../dist/compiler/file-cache.js';
import { resolveSafelist } from '../dist/compiler/safelist.js';
import { GpCssRuntime, compileGpClasses, injectGpClasses } from '../dist/runtime.js';

console.log('Running expanded gp-css test suite...');

// Test 1: Scanner
{
  const sampleHtml =
    '<div class="flex items-center justify-between p-4 bg-panel rounded-xl hover:bg-slate-800 sm:p-6 animate-pulse scale-105 ring-2 ring-primary"><span class="bg-clip-text text-transparent">Glow</span></div>';
  const candidates = scanContent(sampleHtml);
  assert.ok(candidates.has('flex'), 'Should scan flex');
  assert.ok(candidates.has('items-center'), 'Should scan items-center');
  assert.ok(candidates.has('animate-pulse'), 'Should scan animate-pulse');
  assert.ok(candidates.has('scale-105'), 'Should scan scale-105');
  assert.ok(candidates.has('ring-2'), 'Should scan ring-2');
  assert.ok(candidates.has('bg-clip-text'), 'Should scan bg-clip-text');
  console.log('✓ Scanner test passed');
}

// Test 2: Generator Rules & Advanced Utilities
{
  const gen = new GpCssGenerator({ tokens: defaultTokens });

  const pulseRule = gen.generateRule('animate-pulse');
  assert.ok(pulseRule && pulseRule.cssText.includes('gp-pulse'));

  const scaleRule = gen.generateRule('scale-105');
  assert.ok(scaleRule && scaleRule.cssText.includes('scale(1.05)'));

  const rotateRule = gen.generateRule('rotate-45');
  assert.ok(rotateRule && rotateRule.cssText.includes('rotate(45deg)'));

  const ringRule = gen.generateRule('ring-2');
  assert.ok(ringRule && ringRule.cssText.includes('box-shadow'));

  const ringColorRule = gen.generateRule('ring-primary');
  assert.ok(ringColorRule && ringColorRule.cssText.includes('var(--gp-primary'));

  const clipTextRule = gen.generateRule('bg-clip-text');
  assert.ok(clipTextRule && clipTextRule.cssText.includes('-webkit-background-clip: text'));

  const textTransRule = gen.generateRule('text-transparent');
  assert.ok(textTransRule && textTransRule.cssText.includes('color: transparent'));

  const focusWithinRule = gen.generateRule('focus-within:bg-surface-card');
  assert.ok(focusWithinRule && focusWithinRule.selector.includes(':focus-within'));

  const peerHoverRule = gen.generateRule('peer-hover:text-primary');
  assert.ok(peerHoverRule && peerHoverRule.selector.includes('.peer:hover'));

  console.log('✓ Advanced generator rules test passed');
}

// Test 3: Security & Arbitrary Value Sanitization
{
  const gen = new GpCssGenerator({ tokens: defaultTokens });

  // Valid arbitrary values
  const validCalc = gen.generateRule('w-[calc(100%_-_2rem)]');
  assert.ok(
    validCalc && validCalc.cssText.includes('width: calc(100% - 2rem);'),
    'Valid calc arbitrary value with space underscore allowed'
  );

  const validPad = gen.generateRule('p-[15px]');
  assert.ok(validPad && validPad.cssText.includes('padding: 15px;'), 'Valid pixel arbitrary padding allowed');

  // Dangerous injection candidates
  const injectSemi = gen.generateRule('p-[10px;font-size:100px]');
  assert.strictEqual(injectSemi, null, 'Semicolon injection rejected');

  const injectBrace = gen.generateRule('p-[10px}body{background:red]');
  assert.strictEqual(injectBrace, null, 'Brace injection rejected');

  const injectScript = gen.generateRule('bg-[javascript:alert(1)]');
  assert.strictEqual(injectScript, null, 'Javascript URI injection rejected');

  const injectHtml = gen.generateRule('p-[10px<script>]');
  assert.strictEqual(injectHtml, null, 'HTML tag injection rejected');

  console.log('✓ Security & arbitrary value sanitization test passed');
}

// Test 4: Plugin API
{
  const myPlugin = definePlugin(({ addUtility }) => {
    addUtility(
      'custom-badge',
      'display: inline-flex; padding: 0.25rem 0.5rem; background: var(--gp-primary); color: white;'
    );
  });

  const result = compile({
    content: ['<div class="custom-badge"></div>'],
    plugins: [myPlugin]
  });

  assert.ok(result.css.includes('.custom-badge'), 'Custom plugin utility compiled');
  console.log('✓ Plugin API test passed');
}

// Test 5: Directives & Keyframes
{
  const gen = new GpCssGenerator({ tokens: defaultTokens });
  const cssInput = `
@gp-css theme;
@gp-css base;
@gp-css components;
.btn { @apply flex items-center bg-primary; }
@gp-css utilities;
`;
  const result = processDirectives(cssInput, gen, '.flex { display: flex; }', defaultTokens);
  assert.ok(result.css.includes('@keyframes gp-spin'), 'Keyframes injected in base');
  assert.ok(result.css.includes('--gp-color-primary: #4f46e5;'), 'Theme variables emit literal fallbacks without self-referential cycles');
  assert.ok(!result.css.includes('--gp-color-primary: var(--gp-color-primary'), 'No circular CSS variable self-reference');
  assert.ok(result.css.includes('--gp-space-0-5:'), 'Fractional token keys produce valid CSS variable names');
  assert.ok(!result.css.includes('--gp-space-0.5:'), 'Theme variables do not contain invalid fractional names');
  console.log('✓ Directives & Keyframes test passed');
}

// Test 6: v1.2 Variants (dark/rtl/density/@container), Theme Token Sync & @layer
{
  const gen = new GpCssGenerator({ tokens: defaultTokens });

  const darkRule = gen.generateRule('dark:bg-surface-2');
  assert.ok(darkRule && darkRule.selector.includes(':is(.dark, .gp-dark, [data-gp-mode="dark"])'), 'dark: matches gp-ui-theme dark selectors');
  assert.ok(darkRule && darkRule.cssText.includes('var(--gp-surface-2'), 'surface-2 elevation token resolved');

  const rtlRule = gen.generateRule('rtl:text-right');
  assert.ok(rtlRule && rtlRule.selector.includes('[dir="rtl"]'), 'rtl: variant resolved');

  const compactRule = gen.generateRule('compact:p-2');
  assert.ok(compactRule && compactRule.selector.includes('[data-gp-density="compact"]'), 'compact: density variant resolved');

  const mutedRule = gen.generateRule('text-muted');
  assert.ok(mutedRule && mutedRule.cssText.includes('--gp-text-color-muted'), 'text-muted synced with gp-ui-theme');

  const compiled = compile({
    content: ['<div class="@md:grid-cols-2 dark:bg-surface-1 h-control-md duration-instant"></div>'],
    useLayer: true
  });
  assert.ok(
    compiled.css.includes('@layer gp.reset, gp.tokens, gp.compat, gp.theme, gp.components, gp.utilities;'),
    '@layer declaration emitted'
  );
  assert.ok(compiled.css.includes('@layer gp.utilities'), '@layer gp.utilities emitted');
  assert.ok(compiled.css.includes('@container (min-width: 720px)'), '@md: container query emitted');
  assert.ok(compiled.css.includes('--gp-control-height-md'), 'density control height token resolved');
  assert.ok(compiled.css.includes('--gp-duration-instant'), 'v1.2 motion duration token resolved');
  console.log('✓ v1.2 Variants, Token Sync & @layer test passed');
}

// Test 7: v1.3 CSS-first @theme, color-mix() opacity, logical spacing, starting:, PostCSS/Vite plugins
{
  const compiled = compile({
    inputCss: `
@theme {
  --color-brand: oklch(0.62 0.22 295);
  --spacing-card: 1.75rem;
  --radius-pill: 9999px;
}
@gp-css utilities;
`,
    content: [
      '<div class="bg-brand p-card rounded-pill bg-primary/20 border-danger/40 ps-4 me-2 starting:opacity-0"></div>'
    ],
    useLayer: true
  });

  assert.ok(compiled.css.includes('--gp-color-brand: oklch(0.62 0.22 295);'), '@theme emits --gp-color-brand');
  assert.ok(compiled.css.includes('@layer gp.tokens'), '@theme wraps in @layer gp.tokens');
  assert.ok(compiled.css.includes('background-color: var(--gp-color-brand, oklch(0.62 0.22 295));'), 'bg-brand utility generated from @theme');
  assert.ok(compiled.css.includes('padding: var(--gp-space-card, 1.75rem);'), 'p-card utility generated from @theme');
  assert.ok(compiled.css.includes('border-radius: var(--gp-radius-pill, 9999px);'), 'rounded-pill utility generated from @theme');
  assert.ok(compiled.css.includes('color-mix(in oklch,'), 'bg-primary/20 uses native color-mix(in oklch, ...)');
  assert.ok(compiled.css.includes('padding-inline-start: var(--gp-space-4, 1rem);'), 'ps-4 logical spacing generated');
  assert.ok(compiled.css.includes('margin-inline-end: var(--gp-space-2, 0.5rem);'), 'me-2 logical spacing generated');
  assert.ok(compiled.css.includes('@starting-style {'), 'starting:opacity-0 emits @starting-style');

  const postcssPlugin = gpCssPostcssPlugin({ contentDirs: [] });
  assert.strictEqual(postcssPlugin.postcssPlugin, '@generatedpixel/gp-css');

  const vitePlugin = gpCssVitePlugin({ contentDirs: [] });
  assert.strictEqual(vitePlugin.name, '@generatedpixel/gp-css');

  const esbuildPlugin = gpCssEsbuildPlugin({ contentDirs: [] });
  assert.strictEqual(esbuildPlugin.name, 'gp-css-esbuild');

  const manifestCompiled = compile({
    inputCss: '@gp-css utilities;',
    content: ['<div class="bg-brand-accent p-gutter rounded-card"></div>'],
    plugins: [
      fromGpThemeManifest({
        colors: { 'brand-accent': '#ff00aa', unused: '#123456', white: '#ffffff' },
        spacing: { gutter: '1.5rem' },
        radius: { card: '12px' }
      })
    ]
  });
  assert.ok(manifestCompiled.css.includes('--gp-color-brand-accent'), 'manifest color token emitted when used');
  assert.ok(!manifestCompiled.css.includes('bg-unused'), 'unused manifest color utility tree-shaken');
  assert.ok(manifestCompiled.css.includes('--gp-space-gutter'), 'manifest spacing token emitted when used');
  assert.ok(manifestCompiled.css.includes('--gp-radius-card'), 'manifest radius token emitted when used');

  const containerCompiled = compile({
    inputCss: '@gp-css utilities;',
    content: ['<div class="@container w-[calc(100%_+_2rem)] bg-[oklch(0.6_0.2_250_/_0.5)]"></div>']
  });
  assert.ok(containerCompiled.css.includes('container-type: inline-size;'), '@container utility emitted');
  assert.ok(containerCompiled.css.includes('width: calc(100% + 2rem);'), 'calc with + operator allowed');
  assert.ok(containerCompiled.css.includes('background-color: oklch(0.6 0.2 250 / 0.5);'), 'oklch with / alpha allowed');

  const meta = exportGpCssMetadata();
  assert.strictEqual(meta.version, '1.3.0');
  assert.ok(meta.containerUtilities.includes('@container'), 'metadata includes @container');

  console.log('✓ v1.3 @theme, color-mix(), logical spacing, starting: & plugins test passed');
}

// Test 8: Expanded Arbitrary Values & Arbitrary CSS Properties
{
  const gen = new GpCssGenerator({ tokens: defaultTokens });

  const textSize = gen.generateRule('text-[1.125rem]');
  assert.ok(textSize && textSize.cssText.includes('font-size: 1.125rem;'), 'text-[1.125rem] emits font-size');

  const textColor = gen.generateRule('text-[#ff0088]');
  assert.ok(textColor && textColor.cssText.includes('color: #ff0088;'), 'text-[#ff0088] emits color');

  const textLengthHint = gen.generateRule('text-[length:var(--custom-size)]');
  assert.ok(
    textLengthHint && textLengthHint.cssText.includes('font-size: var(--custom-size);'),
    'text-[length:...] forces font-size'
  );

  const borderWidth = gen.generateRule('border-[3px]');
  assert.ok(
    borderWidth && borderWidth.cssText.includes('border-width: 3px; border-style: solid;'),
    'border-[3px] emits border-width'
  );

  const borderColor = gen.generateRule('border-[#00ffaa]');
  assert.ok(borderColor && borderColor.cssText.includes('border-color: #00ffaa;'), 'border-[#00ffaa] emits border-color');

  const minW = gen.generateRule('min-w-[240px]');
  assert.ok(minW && minW.cssText.includes('min-width: 240px;'), 'min-w-[240px] emits min-width');

  const maxW = gen.generateRule('max-w-[90vw]');
  assert.ok(maxW && maxW.cssText.includes('max-width: 90vw;'), 'max-w-[90vw] emits max-width');

  const maxH = gen.generateRule('max-h-[400px]');
  assert.ok(maxH && maxH.cssText.includes('max-height: 400px;'), 'max-h-[400px] emits max-height');

  const topRule = gen.generateRule('top-[12px]');
  assert.ok(topRule && topRule.cssText.includes('top: 12px;'), 'top-[12px] emits top');

  const opacityArb = gen.generateRule('opacity-[0.35]');
  assert.ok(opacityArb && opacityArb.cssText.includes('opacity: 0.35;'), 'opacity-[0.35] emits opacity');

  const zArb = gen.generateRule('z-[999]');
  assert.ok(zArb && zArb.cssText.includes('z-index: 999;'), 'z-[999] emits z-index');

  const arbProp = gen.generateRule('[mask-type:luminance]');
  assert.ok(arbProp && arbProp.cssText.includes('mask-type: luminance;'), '[mask-type:luminance] emits arbitrary property');

  const arbVarWithVariant = gen.generateRule('hover:[--brand:#ff0088]');
  assert.ok(
    arbVarWithVariant &&
      arbVarWithVariant.selector.includes(':hover') &&
      arbVarWithVariant.cssText.includes('--brand: #ff0088;'),
    'hover:[--brand:#ff0088] preserves colon inside brackets'
  );

  // Injection attempts via arbitrary properties must be rejected
  assert.strictEqual(gen.generateRule('[color:red;background:url(evil)]'), null, 'Arbitrary property injection rejected');
  assert.strictEqual(gen.generateRule('[123bad:red]'), null, 'Invalid CSS property name rejected');

  console.log('✓ Expanded arbitrary values & arbitrary CSS properties test passed');
}

// Test 9: Tailwind-Style Safelist (Strings, RegExp, Pattern + Variants, Arbitrary Values)
{
  const resolved = resolveSafelist(
    [
      'bg-[#ff5500] text-[18px]',
      /^bg-(primary|success|danger)$/,
      /^(hover|dark):text-primary$/,
      { pattern: /^border-(primary|warning)$/, variants: ['hover', 'dark'] },
      { pattern: 'p-[20px]', variants: ['md'] }
    ],
    defaultTokens
  );

  assert.ok(resolved.has('bg-[#ff5500]'), 'Safelist includes arbitrary bg string');
  assert.ok(resolved.has('text-[18px]'), 'Safelist includes space-separated arbitrary text size');
  assert.ok(resolved.has('bg-primary') && resolved.has('bg-success') && resolved.has('bg-danger'), 'Safelist regex matches');
  assert.ok(resolved.has('hover:text-primary') && resolved.has('dark:text-primary'), 'Variant-aware bare regex matches');
  assert.ok(resolved.has('border-primary') && resolved.has('hover:border-primary') && resolved.has('dark:border-warning'), 'Pattern + variants matches');
  assert.ok(resolved.has('p-[20px]') && resolved.has('md:p-[20px]'), 'Arbitrary string pattern + variants matches');

  const compiled = compile({
    inputCss: '@gp-css utilities;',
    content: [],
    safelist: [
      'bg-[#ff5500] [mask-type:luminance]',
      { pattern: /^bg-(primary|success)$/, variants: ['hover', 'md'] }
    ]
  });

  assert.ok(compiled.css.includes('background-color: #ff5500;'), 'compile() emits safelist arbitrary bg');
  assert.ok(compiled.css.includes('mask-type: luminance;'), 'compile() emits safelist arbitrary property');
  assert.ok(compiled.css.includes(':hover { background-color: var(--gp-color-primary'), 'compile() emits safelist hover variant');
  assert.ok(compiled.css.includes('@media (min-width: 768px)'), 'compile() emits safelist responsive variant');

  console.log('✓ Safelist (string, RegExp, variants, arbitrary values) test passed');
}

// Test 10: Browser-Safe Runtime Class Compiler & Injector
{
  const runtime = new GpCssRuntime({ useLayer: true });

  const chunk1 = runtime.add('bg-[#123456] text-[1.25rem] hover:bg-[#654321] md:p-[24px]');
  assert.ok(chunk1.includes('@layer gp.utilities'), 'Runtime wraps output in @layer gp.utilities');
  assert.ok(chunk1.includes('background-color: #123456;'), 'Runtime compiles arbitrary bg');
  assert.ok(chunk1.includes('font-size: 1.25rem;'), 'Runtime compiles arbitrary text size');
  assert.ok(chunk1.includes(':hover { background-color: #654321; }'), 'Runtime compiles hover arbitrary bg');
  assert.ok(chunk1.includes('@media (min-width: 768px)'), 'Runtime groups responsive media queries');
  assert.ok(runtime.has('bg-[#123456]'), 'Runtime tracks injected class');

  // Deduplication: re-adding the same classes emits nothing
  const duplicateChunk = runtime.add('bg-[#123456] text-[1.25rem]');
  assert.strictEqual(duplicateChunk, '', 'Runtime deduplicates already-injected classes');

  // RegExp + pattern objects at runtime
  const chunk2 = runtime.add([
    /^text-(primary|success)$/,
    { pattern: 'bg-[#00aa88]', variants: ['dark'] }
  ]);
  assert.ok(chunk2.includes('color: var(--gp-color-primary'), 'Runtime compiles RegExp input');
  assert.ok(chunk2.includes(':is(.dark, .gp-dark, [data-gp-mode="dark"])'), 'Runtime compiles dark variant on arbitrary class');

  // Pure compile helper
  const pureCss = compileGpClasses('p-[10px] [--api-accent:#abcdef]', { useLayer: false });
  assert.ok(!pureCss.includes('@layer'), 'compileGpClasses respects useLayer: false');
  assert.ok(pureCss.includes('padding: 10px;') && pureCss.includes('--api-accent: #abcdef;'), 'compileGpClasses compiles arbitrary rules');

  // SSR-safe default helper (no DOM in Node)
  const ssrCss = injectGpClasses('bg-[#abcdef]');
  assert.ok(ssrCss.includes('background-color: #abcdef;'), 'injectGpClasses works safely without DOM');

  runtime.clear();
  assert.strictEqual(runtime.has('bg-[#123456]'), false, 'clear() resets tracked classes');
  assert.strictEqual(runtime.getCss(), '', 'clear() resets accumulated CSS');

  console.log('✓ Runtime dynamic class compiler & injector test passed');
}

console.log('All expanded gp-css tests passed successfully!');

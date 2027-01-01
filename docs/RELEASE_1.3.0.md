# `@generatedpixel/gp-ui` v1.3.0 Release Notes & Migration Guide

**Release Date:** 2026-12-31  
**Suite Version:** `1.3.0` (`@generatedpixel/gp-ui`, `@generatedpixel/gp-ui-theme`, `@generatedpixel/gp-ui-icons`, `@generatedpixel/gp-css`, `@generatedpixel/gp-grid`, `@generatedpixel/gp-rules`)  
**Angular Support:** Angular 22.3+ (Zoneless, 100% Standalone, `OnPush`, Signal APIs)

---

## Highlights

1. **CSS-First OKLCH Delta Theming (`@generatedpixel/gp-ui-theme`)**
   - Unified 6-layer CSS cascade: `@layer gp.reset, gp.tokens, gp.compat, gp.theme, gp.components, gp.utilities;` so `gp.theme` overrides `gp.compat` and `gp-css` utilities cleanly override `gp.components` without `!important`.
   - 16 compact ~1–2 KB delta themes (**5 core**: `default`, `prism`, `pride`, `obsidian`, `high-contrast` + **11 extended**), using native `light-dark()`, `oklch()`, `color-mix()`, and `@media (prefers-contrast: more)`.
   - Zero-FOUC SSR bootstrap (`getThemeBootstrapScript()` with `</script>` escaping), compiled ESM `.js` + `.d.ts` output, `tokens-manifest.json`, and `@generatedpixel/gp-ui-theme/compat-components.css` bridging `@generatedpixel/components` tokens across Generated Pixel sites.

2. **Single-Registry, Typed & Sanitized Icons (`@generatedpixel/gp-ui-icons`)**
   - Compiled as a first-class `@angular/build:library` package and deduplicated across `gp-ui` onto **one singleton `GpIconRegistry`** (cutting ~26 KB from app bundles).
   - Restored strict `GpIconName` literal autocomplete across all 179 built-in icons (`satisfies Record<string, string>`), added `provideGpIcons(icons, { includeDefaults: false })` for minimal bundles, allowlist-hardened `DOMParser` SVG sanitization (`sanitizeSvgMarkup()`), reactive signal updates, and automatic `aria-hidden` / `role="img"` handling when `ariaLabel` is set.

3. **Unified Platform Core & Secondary Entrypoints (`@generatedpixel/gp-ui`)**
   - **Unified functional bootstrap**: `provideGpUI(withGpTheme(), withGpConfig(), withGpTranslations(), withGpIcons(), withGpDirection())`.
   - **SSR & Overlay Stack Cohesion**: `GpPlatformService` across core overlays/announcer/table; `GpOverlayStackService` with atomic per-event `consumeEscape()` + `ZIndexService` + `GpFocusTrapDirective` across `GpDialog`, `GpDynamicDialog`, `GpDrawer`, `GpBottomSheet`, `GpPopover`, and `GpCommandPalette`; `GpAppendToDirective` preserves `position: fixed` on full-screen modal backdrops.
   - **Forms & Data**: Automatic `GpFormDirective` child control discovery via `GP_FORM_CONTROLLER`, standalone `<gp-form-error>` with `below` / `inline` / `tooltip` placements, high-speed `<gp-table>` virtual scrolling + `GpReactiveDataSource<T>` live signal tracking, and `<gp-devtools>` (`Ctrl+Shift+G`).
   - **Secondary Entrypoints**: `@generatedpixel/gp-ui/testing` (15 semantic ARIA test harnesses) and `@generatedpixel/gp-ui/data` (`GpReactiveDataSource`, `GpSelectionModel`).
   - **Meet Gemma (`<gp-easter-egg>`) & DevTools Console Cat**: Roaming pixel-cat companion summoned via `meow`, Konami code, or `[(active)]` — stays still when clicked while shooting Pride & Trans rainbows — plus an ASCII cat greeting in browser DevTools whenever `@generatedpixel/gp-ui` is used.

4. **`@generatedpixel/gp-css` v2 Engine & Build Plugins**
   - CSS-first `@theme { ... }` directive, `color-mix(in oklch, ...)` opacity modifiers (`bg-primary/20`), logical spacing (`ps-*`, `pe-*`, `ms-*`, `me-*`), `starting:` (`@starting-style`), `@container` utilities, and `calc(+)` / `oklch(... / alpha)` support with hardened CSS injection filtering.
   - Zero-dependency plugins: `./postcss` (`dir-dependency` HMR), `./vite` (`addWatchFile` HMR + `?query` support), `./esbuild` (incremental write-if-changed), and `./theme-manifest` (`fromGpThemeManifest()` with tree-shakeable token registration), backed by `GpCssFileCache` and `exportGpCssMetadata()`.

5. **Multi-Device `@generatedpixel/gp-grid` Studio**
   - Desktop (12-col), Tablet (8-col), and Mobile (4-col) single-screen authoring with Schema v3 JSON persistence, `gpExternalPersistence()` with debounced Promise coalescing, `GpGridWidgetCatalogService` (`addWidgetFromCatalog()`), coarse-pointer touch resize hitboxes, `GpGridDragHandleDirective` export, reactive `createWidgetDataResolver()`, and aligned density scaling + multi-device undo/redo.

6. **Headless `@generatedpixel/gp-rules/core` & Ecosystem Bridges**
   - New zero-`gp-ui`-dependency `@generatedpixel/gp-rules/core` entrypoint (`@generatedpixel/gp-ui` optional in `peerDependenciesMeta`).
   - Added `GpDecisionTable`, `dependsOn` topological sorting, 512-entry LRU token cache in `GpExpressionEvaluator`, hardened `apiCall` (`AbortController` timeout + `res.ok` + `204` safety), versioned JSON envelope export/import (`exportRulesEnvelopeAsJson()`), schema-driven `GpRuleBuilder` (`[fields]`), and wired `GpUiRuleActionsService` toast bridge.

7. **WCAG 2.1 AA Accessibility Hardening (Full Suite)**
   - Completed a component-by-component WCAG 2.1 AA audit and remediation across all 6 packages (`gp-ui`, `gp-ui-theme`, `gp-ui-icons`, `gp-grid`, `gp-rules`, `gp-css`).
   - **Color Contrast & Focus Visibility**: Upgraded light-mode semantic tokens (`secondary`, `success`, `warning`, `info`, `text-muted`, `--gp-input-border`) and `--gp-focus-ring` to meet WCAG 2.1 AA contrast (`≥4.5:1` text / `≥3:1` UI & focus), added high-contrast focus rings to `high-contrast-light.css`, `high-contrast-dark.css`, and `@media (prefers-contrast: more)`, and restored `:focus-visible` outlines across `date-picker`, `date-range-picker`, `paginator`, `html-editor`, `command-palette`, `image`, and all `gp-grid` widgets.
   - **Keyboard & Motion**: Eliminated the `Tab` keyboard trap in `gp-md-editor`; added full arrow/Enter/Space/Escape keyboard operability to `gp-select`, `gp-multi-select`, `gp-cascade-select`, `gp-tree-select`, `gp-split-button`, `gp-menu`, `gp-context-menu`, `gp-menubar`, `gp-tiered-menu`, `gp-mega-menu`, `gp-dock`, `gp-org-chart`, `gp-stepper`, `gp-image`, `gp-command-palette`, `gp-devtools`, and all overlay pickers; added Pause/Play & `prefers-reduced-motion` handling to `gp-carousel` plus a global `@media (prefers-reduced-motion: reduce)` rule in `base.css` and `gp-ui-icons`.
   - **ARIA & Screen Readers**: Un-nested interactive controls in `gp-tabs`, `gp-multi-select`, `gp-file-upload`, and `gp-tree-select`; associated all 17 labels in `GpRuleBuilder`; added `aria-labelledby`/`aria-label`/`aria-pressed`/`aria-invalid`/`aria-live` across `gp-drawer`, `gp-popover`, `gp-toast`, `gp-progress-spinner`, `gp-password`, `gp-otp-input`, `gp-input-text`, `gp-data-view`, `gp-table`, `gp-time-picker`, `gp-color-picker`, `gp-listbox`, `gp-rating`, `gp-scroll-panel`, `gp-virtual-scroller`, and `gp-grid` widgets.

8. **Enterprise CI/CD Integration Guide**
   - Complete copy-pasteable pipeline documentation in [docs/CICD_INTEGRATION.md](CICD_INTEGRATION.md) and live in the demo app at `/cicd` for **Azure Pipelines**, **Jenkins**, and **TeamCity**.

---

## Upgrading from v1.2.0 → v1.3.0

### 1. Update Packages
```bash
npm install @generatedpixel/gp-ui@^1.3.0 @generatedpixel/gp-ui-theme@^1.3.0 @generatedpixel/gp-ui-icons@^1.3.0
# Optional companion packages:
npm install @generatedpixel/gp-grid@^1.3.0 @generatedpixel/gp-rules@^1.3.0
npm install --save-dev @generatedpixel/gp-css@^1.3.0
```

### 2. Switch Theme CSS Import to Subpath Export
```scss
// Before (v1.2.0 — still supported via compat alias, deprecated):
// @import '@generatedpixel/gp-ui-theme/src/index.css';

// Recommended (v1.3.0):
@import '@generatedpixel/gp-ui-theme/index.css';
// Or minimal CSS-first delta setup:
// @import '@generatedpixel/gp-ui-theme/base.css';
// @import '@generatedpixel/gp-ui-theme/themes/prism.css';
// @import '@generatedpixel/gp-ui-theme/compat.css';
```

### 3. Adopt Unified `provideGpUI()` Bootstrap (Optional, Recommended)
```typescript
import { ApplicationConfig } from '@angular/core';
import { provideGpUI, withGpTheme, withGpConfig, withGpIcons } from '@generatedpixel/gp-ui';

export const appConfig: ApplicationConfig = {
  providers: [
    provideGpUI(
      withGpTheme({ defaultTheme: 'prism', defaultMode: 'system' }),
      withGpConfig({ ripple: true }),
      withGpIcons({ 'brand-mark': '<path d="..."/>' })
    )
  ]
};
```

### 4. Update `gp-css` Layer Config (If Using `gp-css` + `gp-ui-theme`)
In `gp-css.config.mjs`, enable `useLayer: true` and use `inputCss: '@gp-css utilities;'` when `gp-ui-theme/index.css` is already imported so utilities sit cleanly in `@layer gp.utilities`.

### 5. Use Secondary Entrypoints for Tests & Headless Rules
```typescript
import { GpButtonHarness, GpTableHarness, GpDialogHarness } from '@generatedpixel/gp-ui/testing';
import { GpReactiveDataSource, GpSelectionModel } from '@generatedpixel/gp-ui/data';
import { GpRuleEngineService, GpDecisionTable, GpExpressionEvaluator } from '@generatedpixel/gp-rules/core';
```

---

## Coming Next in v1.4.0

1. **`@generatedpixel/gp-analytics` — BI, Reporting, Pivot Grid & Dashboard Suite**
   - Already in early preview in the monorepo (`packages/gp-analytics` + live `/analytics` demo) and shipping as a headline release of **v1.4.0** — featuring semantic datasets, `<gp-pivot-grid>`, `<gp-tabular-report>`, `<gp-analytical-chart>`, synchronized `<gp-filter-bar>`, and a full `<gp-dashboard-designer>` powered by `gp-grid` and `gp-rules`.

2. **`@generatedpixel/gp-a11y` — First-Party Native Accessibility Widget & Suite**
   - Our own first-party, zero-third-party-script alternative to accessiBe, engineered directly on `@generatedpixel/gp-ui-theme` CSS tokens and Angular Signals rather than brittle external DOM overlays.
   - Planned capabilities: floating `<gp-a11y-widget>` toolbar with one-click accessibility profiles (Seizure-Safe, Vision-Impaired, Cognitive/ADHD, Keyboard Navigation, Screen Reader), granular text/line-height/letter-spacing scaling, dyslexia-friendly typography mode, high-contrast / monochrome / inverted / color-blindness palettes, highlight links & headings, enhanced focus ring & large cursor, reading guide & focus mask, global animation pause, and persistent user preferences.

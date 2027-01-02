# `@generatedpixel/gp-ui` v1.4.0 Release Notes

**Branch:** `1.4.0`  
**Headline Packages:** `@generatedpixel/gp-a11y` (New GA), `@generatedpixel/gp-css` (Safelist & Runtime Injector), `@generatedpixel/gp-ui` (Overlay & Component Hardening), and `@generatedpixel/gp-analytics` (**Alpha** — moving to Beta in `v1.5.0`)

---

## Highlights

### 1. `@generatedpixel/gp-a11y` — First-Party Native Accessibility Widget & Suite (New)
Our own zero-third-party-script alternative to overlay widgets like accessiBe, built natively on `@generatedpixel/gp-ui`, `@generatedpixel/gp-ui-theme` CSS tokens, and Angular Signals:
- **Floating `<gp-a11y-widget>`** (`Alt+A` shortcut, configurable corner, WCAG 2.1 AA dialog, Accessibility Statement panel, active adjustment count badge).
- **6 One-Click Accessibility Profiles**: Seizure Safe, Vision Impaired, ADHD Friendly, Cognitive & Dyslexia, Keyboard Navigation, and Screen Reader Assist.
- **Granular Controls**: Text scale (`85%`–`200%`), line-height, letter/word spacing, dyslexia-friendly font stack, text alignment, highlight links/headings, hide images, 6 contrast modes, 3 SVG color-blindness filters (Protanopia, Deuteranopia, Tritanopia), saturation, pause animations, enhanced 3px focus ring, large black/white cursors, `<gp-a11y-reading-guide>`, `<gp-a11y-reading-mask>`, and `<gp-a11y-skip-links>`.
- **Headless `@generatedpixel/gp-a11y/core`**: `GpA11yService`, `provideGpA11y()`, and persistent `localStorage` / custom storage adapter support.

### 2. `@generatedpixel/gp-css` — Tailwind-Style Safelist & Runtime Dynamic Class Injector
- Added `safelist` support (strings, `RegExp` patterns, variants, and arbitrary values) to guarantee dynamically constructed utility classes are emitted at build time.
- Added runtime dynamic class compiler & injector for programmatic utility class generation.
- Expanded arbitrary value and arbitrary CSS property support.

### 3. `@generatedpixel/gp-ui` — Overlay Positioning, Autocomplete Width/Placement & Button Fixes
- **PrimeNG-Style `appendTo` & `position: fixed` Safety**:
  - `GpAppendToDirective` now uses `position: fixed` when portaled to `document.body`, keeping overlays anchored even when triggers live inside `position: fixed` headers, sidebars, or dialogs.
  - Added global `withGpConfig({ overlayAppendTo: 'body' | 'self' | string })` default in `GpConfig` / `provideGpUI()`, overridable per component via `[appendTo]` across dropdowns, pickers, menus, popovers, dialogs, drawers, bottom sheets, and speed dials.
  - Extended `GpOverlayPlacement` with `'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'`.
- **Configurable `<gp-autocomplete>` Overlay Sizing & Placement**:
  - Added `panelWidth`, `panelMinWidth` (default `'24rem'`), `panelMaxWidth` (default `'36rem'`), `matchWidth`, and `overlayPlacement` (default `'bottom-start'`, anchored to the left edge beneath the input) and fixed body-portaled overlays expanding to viewport width.
- **`<gp-speed-dial>` & `<gp-split-button>` Fixes**:
  - Fixed duplicate `[class]` binding overwrites in both components, elevated `<gp-speed-dial>` open overlay `z-index`, added `[appendTo]` support to `<gp-speed-dial>`, and reset native `<button>` styling on `<gp-split-button>` dropdown menu items.

### 4. Suite-Wide `@generatedpixel/gp-ui` Component Dogfooding
- Audited and migrated `@generatedpixel/gp-analytics`, `@generatedpixel/gp-grid`, `@generatedpixel/gp-rules`, `@generatedpixel/gp-a11y`, and `apps/gp-ui-demo` to use first-party `gp-ui` components (`GpButton`, `GpInputText`, `GpInputNumber`, `GpSelect`, `GpTextarea`, `GpCheckbox`, `GpChip`, `GpTag`, `GpLabel`, `GpEmptyState`, `GpSegmentedControl`, `GpMessage`) instead of raw HTML form/button controls.

### 5. `@generatedpixel/gp-analytics` — Modular BI Designer, Dashboards & Standalone Widgets (Alpha)
> **Alpha Preview in v1.4.0 — Moving to Beta in v1.5.0.** APIs, layouts, and capabilities are actively evolving.
- **Headless `@generatedpixel/gp-analytics/core`**: Hierarchical `GpAnalyticsCatalog` tree, multi-table joins (`left`/`inner`/`right`/`full`) with bidirectional traversal, `getAllowedAggregationsForType()`, tabular query execution, pivot matrices, banded grouped reports, chart series, calculated measures via `@generatedpixel/gp-rules/core`, `GpAnalyticsSerializer` versioned JSON envelopes with strict link validation, and monotonic RFC 9562 UUID v7 ID generation.
- **`<gp-analytics-designer>`**: 3-column drag-and-drop BI Studio starting empty (pick-and-choose) with automatic direct-join table reachability locking, saved datasets, and widget library authoring.
- **`<gp-dashboard-designer>`**: Powered by `@generatedpixel/gp-grid` with View Mode & self-service Design Mode (drag/resize, Desktop/Tablet/Mobile authoring, widget library picker, cross-filtering, JSON export).
- **`<gp-analytics-widget>`**: Universal standalone BI widget (`KPI`, `Bar`, `Horizontal Bar`, `Line`, `Donut`, `Pivot`, `Table`) usable anywhere without a grid or dashboard.

### 6. Demo Site SEO, Telemetry & Firebase Hosting Deployment
- Added centralized `SeoService` updating `<title>`, meta description/robots/keywords, Open Graph, Twitter Cards, `<link rel="canonical">`, and JSON-LD `BreadcrumbList` across all static routes and 92 component pages.
- Added automated `tools/generate-sitemap.js` (`npm run generate:sitemap`, 106 canonical URLs) wired into `build:demo` and `build-all.js`.
- Added `/stats-for-nerds` codebase telemetry page + `tools/generate-stats.js`, split `/whats-coming` (v1.4) / `/whats-new-1-3` / `/whats-new-1-2` release pages, removed unused Storybook config, and added `deploy-demo.ps1` (`npm run deploy:demo`) for one-command Firebase Hosting deployment.

# Changelog

## [1.4.0] - 2027-01-02

- **New `@generatedpixel/gp-a11y` Native Accessibility Widget & Suite**:
  - Added first-party WCAG 2.1 AA `<gp-a11y-widget>` (`Alt+A` shortcut), 6 one-click accessibility profiles, granular typography/contrast/SVG color-blindness/reading-aid controls (`<gp-a11y-reading-guide>`, `<gp-a11y-reading-mask>`, `<gp-a11y-skip-links>`), and headless `@generatedpixel/gp-a11y/core` (`GpA11yService`, `provideGpA11y()`).
- **`@generatedpixel/gp-analytics` BI Studio (Alpha — Beta in v1.5.0)**:
  - Added early Alpha preview of the modular BI suite: 3-column drag-and-drop `<gp-analytics-designer>` with direct-join table reachability locking, `<gp-dashboard-designer>` powered by `@generatedpixel/gp-grid`, standalone `<gp-analytics-widget>`, `GpAnalyticsSerializer` versioned JSON envelopes with strict link validation, and monotonic RFC 9562 UUID v7 IDs.
- **`@generatedpixel/gp-css` Safelist & Runtime Dynamic Classes**:
  - Added Tailwind-style `safelist` (strings, `RegExp`, variants, arbitrary values), runtime dynamic class compiler/injector, and expanded arbitrary CSS property support.
- **`@generatedpixel/gp-ui` Overlay Positioning, Autocomplete & Button Fixes**:
  - Upgraded `GpAppendToDirective` to use `position: fixed` for `body`-portaled overlays (immune to `position: fixed` ancestors), added `bottom-start`/`bottom-end`/`top-start`/`top-end` placements, and added global `withGpConfig({ overlayAppendTo })` default.
  - Added `panelWidth`, `panelMinWidth`, `panelMaxWidth`, `matchWidth`, and `overlayPlacement` to `<gp-autocomplete>` (defaulting to wider left-aligned panel beneath the input) and fixed body-portaled overlays expanding to viewport width.
  - Fixed `<gp-speed-dial>` and `<gp-split-button>` class binding overwrites, raised `<gp-speed-dial>` open `z-index` + added `[appendTo]`, and reset native button styles on `<gp-split-button>` dropdown menu items.
- **Suite-Wide `gp-ui` Dogfooding**:
  - Migrated `@generatedpixel/gp-analytics`, `@generatedpixel/gp-grid`, `@generatedpixel/gp-rules`, `@generatedpixel/gp-a11y`, and `apps/gp-ui-demo` to use first-party `gp-ui` components instead of raw HTML controls.
- **Demo SEO, Telemetry & Firebase Deploy Tooling**:
  - Added dynamic `SeoService` (canonical URLs, OG/Twitter tags, JSON-LD breadcrumbs) across all routes, automated `tools/generate-sitemap.js` (106 canonical URLs), `/stats-for-nerds` codebase telemetry, split v1.4/v1.3/v1.2 release pages, removed unused Storybook stubs, and added `deploy-demo.ps1`.

## [1.3.0] - 2026-12-31

- **CSS-First OKLCH Theming (`@generatedpixel/gp-ui-theme`)**:
  - Unified 6-layer cascade (`@layer gp.reset, gp.tokens, gp.theme, gp.compat, gp.components, gp.utilities;`) with native `light-dark()`, `oklch()`, `color-mix()`, and `@media (prefers-contrast: more)`.
  - 16 compact ~1–2 KB delta themes (5 core: `default`, `prism`, `pride`, `obsidian`, `high-contrast` + 11 extended), fixed `light-dark()` color syntax on shadows/focus rings, zero-FOUC SSR bootstrap (`getThemeBootstrapScript()`), and `@generatedpixel/gp-ui-theme/compat-components.css` bridging `@generatedpixel/components`.
- **Single-Registry, Typed & Sanitized Icons (`@generatedpixel/gp-ui-icons`)**:
  - Converted `@generatedpixel/gp-ui-icons` to `@angular/build:library` and deduplicated `gp-ui` icons onto one singleton `GpIconRegistry` (~26 KB smaller demo bundle).
  - Restored strict `GpIconName` autocomplete (`satisfies Record<string, string>`), added `provideGpIcons(..., { includeDefaults: false })`, SVG markup sanitization, reactive signal updates, and accessible `ariaLabel`/`role="img"` handling.
- **Core Platform Cohesion & Secondary Entrypoints (`@generatedpixel/gp-ui`)**:
  - Added unified `provideGpUI()` bootstrap, `GpPlatformService` (SSR safety across overlays/announcer/table), `GpOverlayStackService` + `ZIndexService` + `GpFocusTrapDirective` across overlays, `GpLiveAnnouncerService`, `<gp-devtools>`, and `GpReactiveDataSource` live signal tracking wired into `<gp-table>`.
  - Fixed `GpFormDirective` auto-discovery via `GP_FORM_CONTROLLER`, upgraded `<gp-form-error>` placements (`below`, `inline`, `tooltip`), and added secondary entrypoints `@generatedpixel/gp-ui/testing` (15 semantic harnesses) and `@generatedpixel/gp-ui/data`.
- **`@generatedpixel/gp-css` v2 Engine & Plugins**:
  - Added `@theme`, `color-mix()` opacity modifiers, logical spacing, `starting:`, `@container` utilities, `calc(+)` / `oklch(... / alpha)` support, per-file incremental `GpCssFileCache`, Vite/PostCSS watch invalidation, `exportGpCssMetadata()`, and `./esbuild` & `./theme-manifest` exports.
- **Multi-Device `@generatedpixel/gp-grid`**:
  - Added Desktop/Tablet/Mobile authoring with v3 JSON schema, `gpExternalPersistence()` Promise coalescing, `addWidgetFromCatalog()`, coarse-pointer touch resize hitboxes (`24px`/`36px`), `GpGridDragHandleDirective` export, reactive `createWidgetDataResolver()`, and fixed density scaling + multi-device undo/redo.
- **Headless `@generatedpixel/gp-rules/core` & Bridges**:
  - Added zero-`gp-ui`-dependency `./core` entrypoint, `GpDecisionTable`, `dependsOn` topological sort, 512-entry LRU token cache, hardened `apiCall` (`AbortController` + `res.ok`), versioned JSON envelope export/import, schema-driven `GpRuleBuilder` (`[fields]`), and wired `GpUiRuleActionsService` toast bridge.
- **New `<gp-easter-egg>` (Gemma) & DevTools Console Cat**:
  - Added roaming pixel-cat `<gp-easter-egg>` component (summoned via `meow`, Konami code, or `[(active)]`) that stays still when clicked while shooting Pride & Trans spectrum rainbows, plus an ASCII cat greeting in browser DevTools (`printGpConsoleCat()`).
- **Enterprise CI/CD Integration Guide & Release Docs**:
  - Added [docs/CICD_INTEGRATION.md](docs/CICD_INTEGRATION.md), [docs/RELEASE_1.3.0.md](docs/RELEASE_1.3.0.md), and live demo page (`/cicd`) covering Azure Pipelines, Jenkins, and TeamCity, plus fixed dependency-safe publish order across all 6 GA packages (`gp-ui-theme` → `gp-ui-icons` → `gp-css` → `gp-ui` → `gp-grid` → `gp-rules`).
- **WCAG 2.1 AA Accessibility Hardening (Full Suite)**:
  - Audited and remediated all 6 packages for WCAG 2.1 AA compliance: AA-compliant light semantic & border tokens, high-contrast `--gp-focus-ring` and `:focus-visible` outlines, global `@media (prefers-reduced-motion: reduce)`, removal of the `Tab` keyboard trap in `gp-md-editor`, full keyboard/Escape navigation across selects/menus/pickers/modals, Pause/Play autoplay controls in `gp-carousel`, un-nested interactive controls (`gp-tabs`, `gp-multi-select`, `gp-file-upload`), and complete label/ARIA associations across `gp-ui`, `gp-grid`, and `gp-rules`.
- **v1.4.0 Roadmap — `@generatedpixel/gp-analytics` & `@generatedpixel/gp-a11y`**:
  - Early preview of the re-architected modular Angular 22.3 BI, Reporting & Pivot Grid suite (`packages/gp-analytics` + `/analytics` demo) and planned first-party native Accessibility Widget & Suite (`@generatedpixel/gp-a11y`, our native token-driven alternative to accessiBe) — both scheduled for **v1.4.0**.

## [1.2.0] - 2026-12-29

- **Angular 22.3 Upgrade, Zoneless & `@angular/build:library` Migration**:
  - Upgraded Angular toolchain to `22.3.4` (`@angular/core`, `@angular/compiler-cli`, etc.) and `@angular/cli` & `@angular/build` to `22.3.2`.
  - Migrated `gp-ui`, `gp-grid`, and `gp-rules` builds from deprecated `ng-packagr` to `@angular/build:library` with `package.json` `exports` entry points.
  - Enabled Zoneless Change Detection (`provideZonelessChangeDetection()`) across `gp-ui-demo` and the Vitest unit test suite (removing `zone.js` from runtime polyfills).
  - Deprecated and removed `gp-analytics` and `@generatedpixel/gp-blocks` from the active monorepo workspace (full source preserved in git history). `gp-analytics` is planned to return in a future release once its direction is finalized.
  - Fixed `@generatedpixel/gp-rules` `peerDependencies` to `>=18.0.0`.

- **`@generatedpixel/gp-css` v1.2 Engine & Theme Sync**:
  - Fixed `dark:` variant selector to match `:is(.dark, .gp-dark, [data-gp-mode="dark"])` for seamless `GpThemeManager` compatibility.
  - Added `rtl:`, `compact:`, `spacious:`, and `@sm:`..`@2xl:` (`@container`) variants, optional CSS `@layer` orchestration (`useLayer: true` / `--layer`), and real debounced `gp-css watch` mode.
  - Synced `gp-css` tokens with v1.2 elevation (`surface-0`..`surface-4`), density control heights (`control-sm`/`md`/`lg`), motion durations (`duration-instant`/`fast`/`normal`/`slow`), and fixed `text-muted`/`text-disabled`.
  - Auto-generated all 14 lean static theme CSS files (including `obsidian.css`, `slate.css`, `sand.css`) + `all.css` directly from TypeScript tokens in `tools/build-theme.js`.

- **CSP-Safe `@generatedpixel/gp-rules` Expression & Formula Engine**:
  - Replaced `new Function(...)` in `GpConditionEvaluator` and `GpActionExecutor` with a zero-dependency recursive-descent AST evaluator (`GpExpressionEvaluator`).
  - Added syntax validation (`GpExpressionEvaluator.validate`), nullish coalescing (`??`), safe nested property/index access, `COALESCE` / `LEN` helpers, and prototype-pollution blocking.

- **Next-Gen Theming (`@generatedpixel/gp-ui-theme` & `@generatedpixel/gp-ui`)**:
  - Added OKLCH perceptual color math and seed-to-theme generator (`hexToOklch`, `oklchToHex`, `generateOklchScale`, `pickAccessibleForeground`, `createThemeFromSeed`, `GpThemeManager.createSeedTheme`).
  - Added surface elevation tiers (`--gp-surface-0`..`--gp-surface-4`), density scale tokens (`compact` / `comfortable` / `spacious`), `--gp-duration-instant`, automatic `@media (prefers-reduced-motion: reduce)`, and optional `@layer gp-theme` compilation.
  - Added 3 curated enterprise presets: `obsidian`, `slate`, and `sand`, plus density & duration groups in W3C DTCG export.
  - Added SSR-safe Angular Signal `GpThemeService` and `provideGpTheme()` in `@generatedpixel/gp-ui`, plus `density` support on `[gpThemeScope]`.

- **Dual-Track Grid System**:
  - **Responsive Layout Grid (`@generatedpixel/gp-ui`)**: Added `<gp-container>` (with CSS container query support), `<gp-row>`, `<gp-col>` (12-column responsive `xs`..`xxl` + `@container` mode), `<gp-stack>`, `<gp-bento-grid>`, and `<gp-bento-item>`.
  - **Dashboard Grid v2 (`@generatedpixel/gp-grid`)**: Added responsive breakpoint reflow (`[responsive]="true"`), layout serialization (`exportLayout()` / `importLayout()`), signal-driven undo/redo history (`GpGridHistory`), and keyboard drag/resize accessibility with ARIA live announcements.

- **New `@generatedpixel/gp-ui` Components & `<gp-table>` Upgrades**:
  - Added `<gp-otp-input>`, `<gp-segmented-control>`, `<gp-kbd>`, `<gp-copy-button>`, `<gp-code-block>`, and `<gp-sparkline>`.
  - Upgraded `<gp-table>` & `<gp-column>` with left/right sticky pinned columns (`frozen="left" | "right"`), interactive column visibility chooser (`[showColumnChooser]="true"`), and toolbar CSV/JSON export (`[exportable]="true"`).

## [1.0.1] - 2026-09-02

- **`@generatedpixel/gp-rules` Next-Generation Business Rules Engine**:
  - **Dynamic Field-to-Field Comparison**: Added `compareToField` support to evaluate conditions against other dynamic form fields/context values without hardcoding static values.
  - **Extended Operator Matrix**: Added range (`between`, `notBetween`), chronological (`isBefore`, `isAfter`, `isSameDay`, `isBetweenDates`, `isFuture`, `isPast`), collection (`allIn`, `anyIn`, `noneIn`), and length (`hasLength`, `lengthGt`, `lengthLt`) operators.
  - **Asynchronous Remote Validation**: Added `GpConditionEvaluator.evaluateAsync` for asynchronous asyncPredicate validation pipelines.
  - **Value Transformations & Advanced Actions**: Added `transformValue` (`slugify`, `uppercase`, `lowercase`, `titlecase`, `capitalize`, `trim`, `currency`, `phone`), `copyValue`, `setValidationError`, `clearValidationError`, `setClass`, `setStyle`, `setFocus`, and `apiCall`.
  - **Math & Logical Formula Functions**: Extended formula evaluation with built-in functions: `SUM`, `AVG`, `MIN`, `MAX`, `ROUND`, `ABS`, `CEIL`, `FLOOR`, `IF`, `CONCAT`, `UPPER`, `LOWER`, `TRIM`, and `DATE_DIFF`.
  - **Dry-Run Rule Simulator**: Introduced `GpRuleSimulator.simulate(...)` to execute dry-run rule scenarios on mock input data with granular state diff calculations (`changed`, `added`, `removed`).
  - **Static Rule Linter & Validator**: Introduced `GpRuleValidator.validate(...)` for syntax verification, missing trigger detection, and cyclic dependency graph analysis.
  - **Visual Audit Inspector**: Upgraded `<gp-rule-inspector>` with real-time metrics (Total Runs, Match Rate %, Avg Duration ms, Active Rules), search filtering, match status filtering chips, and JSON log export.
  - **Enterprise Rule Presets**: Added presets for password matching, password complexity scoring, credit card brand detection, date range validation, and live title slugification.
  - **Developer Guide**: Added comprehensive `API_GUIDE.md` for `@generatedpixel/gp-rules`.

- **Base Class Architecture & Deduplication**:
  - Added `GpDateBase` unifying calendar date arithmetic, localization, and overlay popups across `GpDatePicker` and `GpDateRangePicker`.
  - Added `GpFeedbackBase` standardizing severity, sizing, dismissal lifecycle, and automatic icon resolution across `GpBadge`, `GpTag`, `GpChip`, and `GpMessage`.
  - Added `GpBlockBase` standardizing JSON schema binding and action dispatching across `GpDynamicForm`, `GpDynamicHeader`, and `GpDynamicStats`.
  - Added `cx(...)` helper in `GpBase` for clean CSS class composition.
  - Removed redundant ControlValueAccessor method overrides across form controls.

- **Quality & Monorepo Verification**:
  - Verified 111 unit test suites across all packages.
  - Synchronized all packages to version `1.0.1`.

## [1.0.0] - 2026-09-01

- **Official v1.0.0 Production Release of the `@generatedpixel` UI Framework Suite**
- **New Package**: `@generatedpixel/gp-rules` — Dynamic, reactive Business Rules Engine with debounced keypress, blur, focus, change, click triggers, condition evaluators, formula calculators, and visual inspector/builder.
- **New Package**: `@generatedpixel/gp-grid` — High-performance responsive dynamic dashboard grid & KPI/Chart widget engine.
- **New Package**: `@generatedpixel/gp-blocks` — 84+ production-ready UI blocks and dynamic JSON metadata schema engine supporting all 22+ component types.
- **100% Angular Signals API**: Monorepo-wide migration across all 65+ components and 84+ blocks to native signals (`input()`, `model()`, `output()`, `contentChild()`, `viewChild()`, `computed()`).
- **Modern Angular Control Flow**: 100% migrated to `@if`, `@else`, `@for (track ...)`, and `@switch`.
- **New Form Components**: `<gp-label>`, `<gp-float-label>`, `<gp-inset-label>`, `<gp-date-range-picker>`, and `[gpInputText]` directive.
- **Design Tokens & Theming**: Expanded `@generatedpixel/gp-ui-theme` with 12 preset palettes, dark/light mode switching, and token-driven CSS variables.
- **Performance & Code-Splitting**: Full route-level lazy loading (`loadComponent`) across all demo pages and playgrounds.
- Synchronized all 8 packages to `1.0.0`: `@generatedpixel/gp-ui`, `@generatedpixel/gp-ui-theme`, `@generatedpixel/gp-ui-icons`, `@generatedpixel/gp-css`, `@generatedpixel/gp-grid`, `@generatedpixel/gp-blocks`, `@generatedpixel/gp-rules`.

- Release of gp-ui version 1.0.1
- Production components, theming tokens, and accessibility enhancements.

## [0.1.0] - 2026-08-25

- Release of @generatedpixel gp-ui suite v0.1.0
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, and @generatedpixel/gp-ui-icons

## [0.1.1] - 2026-08-25

- Release of @generatedpixel gp-ui suite v0.1.1
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, and @generatedpixel/gp-ui-icons

## [0.1.2] - 2026-08-26

- Release of @generatedpixel gp-ui suite v0.1.2
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, and @generatedpixel/gp-ui-icons

## [0.1.3] - 2026-08-26

- Release of @generatedpixel gp-ui suite v0.1.3
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, and @generatedpixel/gp-ui-icons

## [0.1.4] - 2026-08-26

- Release of @generatedpixel gp-ui suite v0.1.4
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, and @generatedpixel/gp-ui-icons

## [0.1.5] - 2026-08-26

- Release of @generatedpixel gp-ui suite v0.1.5
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, and @generatedpixel/gp-ui-icons

## [0.1.6] - 2026-08-27

- Release of @generatedpixel gp-ui suite v0.1.6
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, and @generatedpixel/gp-ui-icons

## [0.1.7] - 2026-08-27

- Release of @generatedpixel gp-ui suite v0.1.7
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, and @generatedpixel/gp-ui-icons

## [0.1.8] - 2026-08-27

- Release of @generatedpixel gp-ui suite v0.1.8
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [0.1.9] - 2026-08-27

- Release of @generatedpixel gp-ui suite v0.1.9
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [0.2.0] - 2026-08-28

- Release of @generatedpixel gp-ui suite v0.2.0
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [0.2.1] - 2026-08-28

- Release of @generatedpixel gp-ui suite v0.2.1
- Modular base class architecture (`GpButtonBase`, `GpInputBase`, `GpSelectBase`, `GpCheckableBase`, `GpMenuBase`, `GpOverlayBase`, `GpPanelBase`)
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [0.4.0] - 2026-08-29

- Release of @generatedpixel gp-ui suite v0.4.0
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [0.4.1] - 2026-08-30

- Release of @generatedpixel gp-ui suite v0.4.1
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [0.5.0] - 2026-08-30

- Release of @generatedpixel gp-ui suite v0.5.0
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, @generatedpixel/gp-css, @generatedpixel/gp-blocks, and @generatedpixel/gp-grid

## [0.6.0] - 2026-09-01

- Release of @generatedpixel gp-ui suite v0.6.0
- Added comprehensive Label Component Suite (`<gp-label>`, `<gp-float-label>`, `<gp-inset-label>`)
- Full migration across library packages to 100% Angular Signals API (`input()`, `model()`, `output()`, `contentChild()`, `viewChild()`, `computed()`, `signal()`)
- Extracted all HTML templates and SCSS stylesheets into dedicated, standalone `.component.html` and `.component.scss` files
- Added granular theme design tokens for labels, floating labels, inset labels, and form fields in `@generatedpixel/gp-ui-theme`
- Enhanced Pride theme and customizable scrollbar design tokens
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, @generatedpixel/gp-css, @generatedpixel/gp-blocks, and @generatedpixel/gp-grid

## [0.6.0] - 2026-09-01

- Release of @generatedpixel gp-ui suite v0.6.0
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [1.0.0] - 2026-09-01

- Release of @generatedpixel gp-ui suite v1.0.0
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [1.0.1] - 2026-09-02

- Release of @generatedpixel gp-ui suite v1.0.1
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [1.0.2] - 2026-09-03

- Release of @generatedpixel gp-ui suite v1.0.2
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [1.0.3] - 2026-09-04

- Release of @generatedpixel gp-ui suite v1.0.3
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [1.0.4] - 2026-09-07

- Release of gp-ui version 1.0.4
- Production components, theming tokens, and accessibility enhancements.

## [1.1.0] - 2026-09-07
- Release of @generatedpixel gp-ui suite v1.1.0
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [1.1.1] - 2026-09-07
- Release of @generatedpixel gp-ui suite v1.1.1
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [1.1.2] - 2026-09-07
- Release of @generatedpixel gp-ui suite v1.1.2
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

## [1.1.2] - 2026-09-07
- Release of @generatedpixel gp-ui suite v1.1.2
- Synchronized @generatedpixel/gp-ui, @generatedpixel/gp-ui-theme, @generatedpixel/gp-ui-icons, and @generatedpixel/gp-css

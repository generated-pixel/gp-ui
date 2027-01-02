/**
 * Data-driven roadmap & changelog for the next upcoming gp-ui release.
 * Add or update entries here as new features are built on the active release branch.
 */

export type UpcomingStatus = 'ready' | 'in-progress' | 'planned';

export type UpcomingPackage =
  | 'gp-analytics'
  | 'gp-a11y'
  | 'gp-ui-theme'
  | 'gp-css'
  | 'gp-ui'
  | 'gp-grid'
  | 'gp-rules'
  | 'ecosystem';

export interface UpcomingFeatureItem {
  id: string;
  title: string;
  package: UpcomingPackage;
  status: UpcomingStatus;
  summary: string;
  highlights: string[];
  demoRoute?: string;
  demoLabel?: string;
  codeSnippet?: string;
  codeLanguage?: string;
}

export interface UpcomingReleaseMeta {
  version: string;
  codename: string;
  branch: string;
  released?: boolean;
  headline: string;
  description: string;
  items: UpcomingFeatureItem[];
}

export const UPCOMING_V14_RELEASE: UpcomingReleaseMeta = {
  version: '1.4.0',
  codename: 'Self-Service BI Studio, Native Accessibility Suite & Runtime Dynamic CSS',
  branch: '1.4.0',
  released: false,
  headline: "What's Coming in v1.4.0",
  description:
    'A living preview of everything being built for v1.4.0 — first-party @generatedpixel/gp-a11y accessibility suite, Tailwind-style safelist & runtime dynamic CSS in gp-css, and an early Alpha preview of @generatedpixel/gp-analytics BI & Dashboard Studio (moving to Beta in v1.5.0).',
  items: [
    {
      id: 'gp-analytics-query-designer',
      title: '3-Column Drag-and-Drop BI Query & Widget Designer (Alpha)',
      package: 'gp-analytics',
      status: 'in-progress',
      summary:
        'Early Alpha preview in v1.4.0 (moving to Beta in v1.5.0): interactive <gp-analytics-designer> with schema tree catalog, empty pick-and-choose startup, multi-table joins, and automatic direct-join table reachability locking.',
      highlights: [
        '3-column drag-and-drop workspace: Schema & Joins tree, Drop Zones / Query Configurator, and Live Preview + Widget Library',
        'Multi-table joins (inner, left, right, full) with bidirectional join traversal and automatic table locking for unreachable tables',
        'Type-aware aggregations (sum, avg, count, min, max, distinctCount), group-by, sorting, filtering, and calculated measures via GpExpressionEvaluator',
        'Standalone <gp-analytics-widget> mode lets you drop any designed chart, KPI, pivot grid, or tabular report anywhere without a dashboard'
      ],
      demoRoute: '/analytics',
      demoLabel: 'Open BI Studio',
      codeSnippet: `<gp-analytics-designer
  [tables]="tables"
  [joins]="joins"
  [widgetLibrary]="widgetLibrary"
  (widgetSaved)="onWidgetSaved($event)"
/>`,
      codeLanguage: 'html'
    },
    {
      id: 'gp-analytics-self-service-dashboards',
      title: 'Self-Service Dashboards, Widget Library & gp-grid Authoring (Alpha)',
      package: 'gp-analytics',
      status: 'in-progress',
      summary:
        'Compose multi-device BI dashboards with <gp-dashboard-designer>, powered by gp-grid drag/resize authoring, cross-filtering, and a reusable widget library picker.',
      highlights: [
        'Toggle seamlessly between View Mode and Design Mode with Desktop/Tablet/Mobile responsive gp-grid layouts',
        'GpAnalyticsWidgetLibrary & dashboard library picker to save, browse, and add widgets onto any dashboard',
        'Embedded flex-fit widget mode fills 100% of grid cells cleanly across charts, KPIs, pivot grids, and tabular reports',
        'Interactive cross-filtering across widgets on the same dashboard canvas'
      ],
      demoRoute: '/analytics',
      demoLabel: 'Try Dashboard Designer'
    },
    {
      id: 'gp-analytics-json-uuidv7',
      title: 'Portable JSON Schema Persistence & Monotonic RFC 9562 UUID v7 IDs (Alpha)',
      package: 'gp-analytics',
      status: 'in-progress',
      summary:
        'Serialize and restore complete schemas, joins, widgets, and dashboards with strict link validation and time-ordered UUID v7 identifiers.',
      highlights: [
        'GpAnalyticsSerializer versioned JSON schema envelopes for saving/loading dashboards and widget libraries to any API or database',
        'Strict link validation verifies table, field, and join references before hydrating persisted definitions',
        'Monotonic RFC 9562 UUID v7 ID generation across all BI entities (tables, fields, joins, widgets, dashboards)'
      ],
      demoRoute: '/analytics',
      demoLabel: 'Try JSON Save/Load'
    },
    {
      id: 'gp-a11y-native-suite',
      title: '@generatedpixel/gp-a11y — Native Accessibility Widget & Suite',
      package: 'gp-a11y',
      status: 'ready',
      summary:
        'First-party, zero-third-party-script alternative to overlay tools like accessiBe — engineered natively on @generatedpixel/gp-ui-theme CSS tokens and Angular Signals.',
      highlights: [
        'Floating <gp-a11y-widget> (Alt+A shortcut) and <gp-a11y-skip-links> with persistent localStorage preferences',
        'One-click accessibility profiles: Seizure-Safe, Vision-Impaired, Cognitive/ADHD, Keyboard Navigation, and Screen Reader',
        'Live text size, line height, letter spacing, dyslexia-friendly font, high-contrast / monochrome / inverted / color-blindness palettes',
        'Highlight links & headings, enhanced focus ring, large cursor, reading guide & focus mask, and instant global animation pause'
      ],
      demoRoute: '/accessibility',
      demoLabel: 'Open Accessibility Playground',
      codeSnippet: `<gp-a11y-skip-links />
<gp-a11y-widget position="bottom-left" [enableShortcut]="true" />`,
      codeLanguage: 'html'
    },
    {
      id: 'gp-css-safelist-runtime-arbitrary',
      title: 'Tailwind-Style Safelist, Runtime Dynamic CSS & Expanded Arbitrary Values',
      package: 'gp-css',
      status: 'ready',
      summary:
        'Generate dynamic utility classes from strings, RegExps, or API endpoints at build time or runtime with full arbitrary value and arbitrary CSS property support.',
      highlights: [
        'Build-time safelist in gp-css.config.mjs, compile(), CLI, PostCSS, Vite & esbuild: accepts strings, RegExps, and { pattern, variants }',
        'Zero-Node-dependency @generatedpixel/gp-css/runtime (injectGpClasses / GpCssRuntime) for compiling & deduplicating API/CMS classes in the browser or SSR',
        'Smart arbitrary value disambiguation: text-[1.125rem] (font-size) vs text-[#ff0088] (color), border-[3px] vs border-[#00ffaa]',
        'Expanded arbitrary sizing/positioning/opacity/z-index plus arbitrary CSS properties ([mask-type:luminance], hover:[--brand:#ff0088]) with strict injection sanitization'
      ],
      demoRoute: '/gp-css',
      demoLabel: 'View gp-css Docs',
      codeSnippet: `import { injectGpClasses } from '@generatedpixel/gp-css/runtime';

// Inject dynamic classes from an API endpoint at runtime
injectGpClasses([
  'bg-[#ff5500] text-white p-[18px] hover:bg-[#cc4400]',
  { pattern: /^(bg|text)-(primary|success|danger)$/, variants: ['hover', 'dark'] }
]);`,
      codeLanguage: 'typescript'
    },
    {
      id: 'v14-release-notes-demo-polish',
      title: 'Dedicated Release Pages & Demo Navigation Polish',
      package: 'ecosystem',
      status: 'ready',
      summary:
        'Organized release history into dedicated v1.4 What\'s Coming, v1.3 What\'s New, and v1.2 What\'s New pages with highlighted v1.4 sidebar badges.',
      highlights: [
        'Distinct success-highlighted v1.4 badges in the sidebar and collapsed flyout navigation',
        'Dedicated routes: /whats-coming (v1.4), /whats-new-1-3 (v1.3), and /whats-new-1-2 (v1.2)',
        'Interactive 4-tab /analytics BI Studio and /accessibility playground wired into the Command Palette'
      ],
      demoRoute: '/whats-new-1-3',
      demoLabel: 'View v1.3 Release Notes'
    }
  ]
};

export const RELEASE_V13: UpcomingReleaseMeta = {
  version: '1.3.0',
  codename: 'Modern CSS-First Theming, Multi-Device Grid & Ecosystem Cohesion',
  branch: '1.3.0',
  released: true,
  headline: "What's New in v1.3.0",
  description:
    'Everything shipped in v1.3.0 — CSS-first OKLCH theming, gp-css v2, multi-device gp-grid authoring with v3 JSON persistence, unified provideGpUI() bootstrap, gp-rules bridges, and 100% modern Angular 22.3 architecture.',
  items: [
    {
      id: 'css-first-base-engine',
      title: 'CSS-First Token Engine (oklch + light-dark + @layer)',
      package: 'gp-ui-theme',
      status: 'ready',
      summary:
        'Ground-up CSS-first base stylesheet using native light-dark(), oklch(), and color-mix() with a unified 6-layer cascade.',
      highlights: [
        'Unified cascade: @layer gp.reset, gp.tokens, gp.theme, gp.compat, gp.components, gp.utilities',
        'Hover, active, subtle tint, border, and elevation states derived natively via color-mix(in oklch, ...)',
        'Zero-JS scoped light/dark sub-theming anywhere in the DOM via color-scheme',
        'Thin compat.css alias layer preserves 1.2.0 --gp-* variables through 1.x'
      ],
      demoRoute: '/theming',
      demoLabel: 'Open Theme Studio',
      codeSnippet: `@import '@generatedpixel/gp-ui-theme/base.css';
@import '@generatedpixel/gp-ui-theme/themes/prism.css';
@import '@generatedpixel/gp-ui-theme/themes/pride.css';
/* Optional 1.2.0 backwards-compat aliases */
@import '@generatedpixel/gp-ui-theme/compat.css';`,
      codeLanguage: 'css'
    },
    {
      id: 'delta-themes-subpaths',
      title: '~1 KB Delta Themes & Curated Core Set',
      package: 'gp-ui-theme',
      status: 'ready',
      summary:
        'Theme stylesheets now emit only their token deltas (~1.0–1.8 KB instead of ~18–20 KB — over 90% smaller) with tree-shakeable package exports.',
      highlights: [
        '5 curated core themes: Default, Prism (GP Spectrum), Pride (LGBTQ+), Obsidian, High Contrast (WCAG AAA)',
        'Pride & Prism aligned across all Generated Pixel sites with signature radial backdrops',
        'Subpath exports: @generatedpixel/gp-ui-theme/base.css, /themes/*, /schema, /tokens',
        'Auto-generated tokens-manifest.json for external tooling and gp-css sync'
      ],
      demoRoute: '/theming',
      demoLabel: 'Inspect Live Delta CSS'
    },
    {
      id: 'ssr-view-transitions',
      title: 'Zero-FOUC SSR Bootstrap & View Transitions',
      package: 'gp-ui-theme',
      status: 'ready',
      summary:
        'Prevent flash of wrong theme on initial render and enable smooth animated theme switching with automatic reduced-motion fallback.',
      highlights: [
        'getThemeBootstrapScript() outputs a ~450-byte inline <head> script',
        'GpThemeManager.applyDeltaTheme() & GpThemeService.setTheme(..., useViewTransition)',
        'Automatically disables animations when prefers-reduced-motion: reduce is active'
      ],
      codeSnippet: `import { getThemeBootstrapScript } from '@generatedpixel/gp-ui-theme';

const headScript = getThemeBootstrapScript({
  defaultTheme: 'prism',
  defaultMode: 'system'
});`,
      codeLanguage: 'typescript'
    },
    {
      id: 'gp-css-v2-at-theme',
      title: 'CSS-First @theme Config & Modern Utilities',
      package: 'gp-css',
      status: 'ready',
      summary:
        'Declare custom design tokens directly in CSS with @theme { ... } to automatically register matching utilities and CSS variables.',
      highlights: [
        '@theme { --color-brand: oklch(...); --spacing-card: 1.75rem; } auto-generates bg-brand, p-card, etc.',
        'Native color-mix(in oklch, ...) opacity modifiers: bg-primary/20, border-danger/40',
        'Logical spacing utilities (ps-*, pe-*, ms-*, me-*) and starting: (@starting-style) variant',
        'Canonical v1.3.0 --gp-color-* token bindings with 1.2.0 fallbacks'
      ],
      demoRoute: '/gp-css',
      demoLabel: 'View gp-css v2 Docs',
      codeSnippet: `@theme {
  --color-brand: oklch(0.62 0.22 295);
  --radius-pill: 9999px;
}

@gp-css utilities;`,
      codeLanguage: 'css'
    },
    {
      id: 'gp-css-postcss-vite',
      title: 'Zero-Dependency PostCSS, Vite, esbuild & Manifest Sync Plugins',
      package: 'gp-css',
      status: 'ready',
      summary:
        'Integrate @generatedpixel/gp-css directly into Angular, Vite, and Webpack build pipelines with live theme manifest synchronization.',
      highlights: [
        '@generatedpixel/gp-css/postcss — PostCSS v8 plugin for Angular & Webpack',
        '@generatedpixel/gp-css/vite — Vite pre-transform plugin with template scanning',
        'gpCssEsbuildPlugin() — native @angular/build esbuild hook for automatic rebuilds',
        'fromGpThemeManifest() — auto-generates theme utility classes from tokens-manifest.json'
      ],
      demoRoute: '/gp-css',
      demoLabel: 'See Plugin Setup'
    },
    {
      id: 'gp-table-virtual-editable-grid',
      title: 'High-Speed Editable Data Grid (<gp-table> Virtual Scroll & Column Filters)',
      package: 'gp-ui',
      status: 'ready',
      summary:
        'Render 10,000+ editable rows with inline inputs, dropdown buttons, per-column filters, custom sortBy comparators, and smart cell click guards.',
      highlights: [
        'Built-in [virtualScroll]="true" with sticky headers renders only visible viewport rows + overscan',
        'Smart [autoSizeColumns]="true" shrinks checkbox/switch/boolean columns automatically and fits inputs/buttons without clipping',
        'Interactive [resizableColumns]="true" with drag handles and double-click to auto-fit individual columns',
        'Per-column header filter row ([filterable]="true" + custom #filter templates), custom [sortBy], and interactive cell click guards'
      ],
      demoRoute: '/component/table',
      demoLabel: 'Try 2,000-Row Editable Grid'
    },
    {
      id: 'form-labels-and-error-control',
      title: 'Unified Label Suite Parity & Standalone <gp-form-error> Placements',
      package: 'gp-ui',
      status: 'ready',
      summary:
        'Brought full gp-label property parity to gp-float-label and gp-inset-label, and upgraded gp-form-error into a standalone blur-validating error control with below, inline, and tooltip placements.',
      highlights: [
        'gp-float-label & gp-inset-label now support for, text, icon, required, optional, optionalText, size, severity, disabled, and helpText (while preserving projected <label> compatibility)',
        'Standalone <gp-form-error> attaches to any native input or gp-ui component via wrapper, [target], for="id", or [control] — no gp-label required',
        'Automatic blur required validation sets aria-invalid="true" & .gp-input-invalid when a required field is left empty and clears immediately on input',
        'Three placement modes: placement="below", placement="inline" (badge beside the field), and placement="tooltip" (compact alert icon with hover/focus/click popover)'
      ],
      demoRoute: '/component/form-error',
      demoLabel: 'Try Form Error Placements',
      codeSnippet: `<gp-form-error placement="inline" [required]="true" requiredMessage="Email is required">
  <gp-float-label variant="on" for="email" text="Work Email" [required]="true" helpText="Used for alerts">
    <input id="email" gpInputText placeholder=" " />
  </gp-float-label>
</gp-form-error>`,
      codeLanguage: 'html'
    },
    {
      id: 'gp-grid-multi-device',
      title: 'Multi-Device Grid Layouts, Single-Screen Authoring & v3 JSON',
      package: 'gp-grid',
      status: 'ready',
      summary:
        'Author Desktop, Tablet, and Mobile dashboard layouts on a single screen and export portable Schema v3 JSON to any external database or API.',
      highlights: [
        '[(deviceMode)] authoring switcher (Desktop 12-col, Tablet 8-col / 768px, Mobile 4-col / 390px, or Auto)',
        'Smart cascade + pin-on-edit: uncustomized smaller devices auto-reflow from Desktop; customized devices stay pinned while widget add/remove syncs everywhere',
        'Per-device widget visibility (toggleWidgetVisibilityOnDevice) & resetDeviceLayout() / copyDeviceLayout()',
        'Async gpExternalPersistence({ load, save, debounceMs }) with live saveStatus signal & automatic v2 → v3 JSON upgrade'
      ],
      demoRoute: '/grid',
      demoLabel: 'Try Multi-Device Grid Studio',
      codeSnippet: `<gp-grid
  [(items)]="widgets"
  [(deviceMode)]="deviceMode"
  [(responsiveLayouts)]="responsiveDoc"
  [persistence]="externalPersistence"
  [showGridLines]="true"
  optionsMode="modal"
/>`,
      codeLanguage: 'html'
    },
    {
      id: 'gp-grid-ux-options',
      title: 'Grid UX Overhaul, Aligned Guide Cells & Diff-Aware Options Modal',
      package: 'gp-grid',
      status: 'ready',
      summary:
        'Major interaction, visual, and accessibility upgrades for gp-grid including pixel-aligned CSS Grid guides, modal options with change diffing, and @container adaptive widgets.',
      highlights: [
        'CSS Grid guide cells aligned pixel-for-pixel with columns, rowHeight, and gap',
        'optionsMode="modal" opens a gp-dialog and emits (optionsClose) / (itemOptionsClose) with a full field-level change diff & summary',
        '5px drag threshold, Escape-to-cancel, live W×H / Col-Row placeholder HUD, East/South edge resizing, and viewport edge auto-scroll',
        '@container gp-widget adaptive compact layout, interactive lock toggle, declarative [itemRules], GpGridWidgetCatalogService, and [registerCommands] Command Palette bridge'
      ],
      demoRoute: '/grid',
      demoLabel: 'Open Grid Studio'
    },
    {
      id: 'unified-provide-gp-ui',
      title: 'Unified provideGpUI() Bootstrap, Overlay Stack & Platform Core',
      package: 'gp-ui',
      status: 'ready',
      summary:
        'Configure theme, icons, i18n namespaces, direction, and global settings in one functional provider alongside shared overlay, SSR platform, and accessibility services.',
      highlights: [
        'provideGpUI(withGpTheme(), withGpConfig(), withGpTranslations(), withGpIcons(), withGpDirection())',
        'GpOverlayStackService ensures Escape closes only the topmost overlay and restores trigger focus',
        'GpAppendToDirective automatically propagates ancestor [gpThemeScope] & density onto portaled overlays',
        'GpPlatformService (SSR-safe), GpLiveAnnouncerService (WCAG live regions), extensible i18n namespaces, and GpThemeService.densityScale()'
      ],
      demoRoute: '/getting-started',
      demoLabel: 'View Setup Guide',
      codeSnippet: `export const appConfig = {
  providers: [
    provideGpUI(
      withGpTheme({ defaultTheme: 'prism', defaultMode: 'system' }),
      withGpConfig({ ripple: true }),
      withGpIcons({ 'brand-mark': '<path .../>' })
    )
  ]
};`,
      codeLanguage: 'typescript'
    },
    {
      id: 'gp-rules-ecosystem-bridges',
      title: 'gp-rules ↔ gp-ui Service Actions, Validation & Schema Bridges',
      package: 'gp-rules',
      status: 'ready',
      summary:
        'Connect CSP-safe business rules directly into gp-ui feedback services, form validation pipelines, and typed rule builder schemas.',
      highlights: [
        'GpUiRuleActionsService & provideGpUiRuleActions() — trigger Toast, ConfirmDialog, and BlockUI directly from rules',
        'createGpRuleValidator() — run gp-rules condition trees natively inside gp-ui GpValidatorFn pipelines',
        'GpRuleFieldSchema — typed field metadata for schema-driven rule authoring'
      ],
      demoRoute: '/rules',
      demoLabel: 'Explore Rules Studio'
    },
    {
      id: 'devtools-harnesses-primitives',
      title: '<gp-devtools>, Test Harnesses, GpReactiveDataSource & Typed Icons',
      package: 'gp-ui',
      status: 'ready',
      summary:
        'First-party developer tools, DOM-agnostic component test harnesses, universal reactive data/selection primitives, and strict icon name autocomplete.',
      highlights: [
        '<gp-devtools> floating panel (Ctrl+Shift+G) for live Mode, Density, RTL, Overlay Stack, and Command Palette inspection',
        'Official test harnesses: GpButtonHarness, GpSwitchHarness, GpDialogHarness, and GpTableHarness',
        'Universal GpReactiveDataSource<T> (Signals, Observables, Promises, fetchers) & GpSelectionModel<T> with range select',
        'Strict GpIconName union type with 177 registered icons (including newly added play & rocket)'
      ],
      demoRoute: '/whats-new-1-2',
      demoLabel: 'Open v1.2 Showcase'
    },
    {
      id: 'angular-22-modernization',
      title: '100% Modern Angular 22.3 Architecture & Full Demo Coverage',
      package: 'ecosystem',
      status: 'ready',
      summary:
        'Audited and modernized every package and demo page to idiomatic Angular 22.3 signal APIs with 90/90 live component doc previews.',
      highlights: [
        'Zero legacy decorators (@Input, @Output, @ViewChild, @ContentChild, @HostListener, @HostBinding) across the entire monorepo',
        '100% inject() DI, host metadata, native [class]/[style], targeted standalone imports, and architectural lint enforcement',
        'All 90 component documentation pages now feature live interactive previews with populated datasets and 0 missing icons'
      ],
      demoRoute: '/component/stat-card',
      demoLabel: 'Browse Component Docs'
    },
    {
      id: 'component-layer-migration',
      title: 'Full Component Stylesheet Layer & Token Migration',
      package: 'gp-ui',
      status: 'ready',
      summary:
        'Migrated all 108 component stylesheets across gp-ui, gp-grid, and gp-rules into @layer gp.components using canonical v1.3.0 tokens.',
      highlights: [
        '108 stylesheets wrapped in @layer gp.components so gp-css utilities always override cleanly without !important',
        '1,795 legacy CSS variable references upgraded to canonical --gp-color-*, --gp-radius-*, --gp-text-*, and --gp-duration-* tokens',
        'Runtime GpThemeManager compiler synced to emit canonical v1.3.0 tokens alongside 1.2.0 aliases'
      ]
    },
    {
      id: 'gp-easter-egg-gemma',
      title: '<gp-easter-egg> (Gemma) & DevTools Console Cat',
      package: 'gp-ui',
      status: 'ready',
      summary:
        'Meet Gemma — our roaming pixel-cat companion who stays still when clicked while shooting Pride & Trans rainbows, plus an ASCII cat greeting in browser DevTools.',
      highlights: [
        'Summon Gemma via typing "meow", Konami code (↑↑↓↓←→←→BA), Command Palette, or [(active)]="true"',
        'Clicking/petting Gemma keeps her stationary while launching an 8-color Pride + Trans rainbow burst',
        'printGpConsoleCat() greets developers once per session in browser DevTools (auto-skipped in SSR/tests)'
      ],
      demoRoute: '/component/easter-egg',
      demoLabel: 'Meet Gemma'
    },
    {
      id: 'wcag-21-aa-compliance',
      title: 'Full-Suite WCAG 2.1 AA Accessibility Audit & Hardening',
      package: 'ecosystem',
      status: 'ready',
      summary:
        'Audited and remediated every component across gp-ui, gp-ui-theme, gp-ui-icons, gp-grid, and gp-rules for WCAG 2.1 AA compliance.',
      highlights: [
        'AA-compliant semantic color tokens, >=3:1 input borders, high-contrast --gp-focus-ring, and restored :focus-visible outlines',
        'Global @media (prefers-reduced-motion: reduce) fallback plus Pause/Play & hover/focus pause on <gp-carousel>',
        'Zero keyboard traps (fixed Tab in gp-md-editor) and full keyboard/Escape navigation across selects, menus, pickers, and overlays',
        'Clean ARIA roles, un-nested interactive controls, live announcements, and associated labels across all forms and widgets'
      ]
    }
  ]
};

/** Backwards-compatible alias pointing to the active upcoming release (v1.4.0). */
export const UPCOMING_RELEASE = UPCOMING_V14_RELEASE;

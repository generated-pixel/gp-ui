/**
 * Data-driven roadmap & changelog for the next upcoming gp-ui release.
 * Add or update entries here as new features are built on the active release branch.
 */

export type UpcomingStatus = 'ready' | 'in-progress' | 'planned';

export type UpcomingPackage = 'gp-ui-theme' | 'gp-css' | 'gp-ui' | 'gp-grid' | 'gp-rules' | 'ecosystem';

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
  headline: string;
  description: string;
  items: UpcomingFeatureItem[];
}

export const UPCOMING_RELEASE: UpcomingReleaseMeta = {
  version: '1.3.0',
  codename: 'Modern CSS-First Theming & gp-css v2',
  branch: '1.3.0',
  headline: "What's Coming in v1.3.0",
  description:
    'A living preview of features currently being built for the next minor release. Items marked Ready are already implemented on the 1.3.0 branch and testable right here in the demo.',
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
      title: 'Zero-Dependency PostCSS & Vite Plugins',
      package: 'gp-css',
      status: 'ready',
      summary:
        'Integrate @generatedpixel/gp-css directly into Angular, Vite, and Webpack build pipelines without running a separate CLI watcher.',
      highlights: [
        '@generatedpixel/gp-css/postcss — PostCSS v8 plugin for Angular & Webpack',
        '@generatedpixel/gp-css/vite — Vite pre-transform plugin with template scanning',
        'Zero external runtime dependencies'
      ],
      demoRoute: '/gp-css',
      demoLabel: 'See Plugin Setup'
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
      id: 'gp-analytics-return',
      title: 'Next-Gen @generatedpixel/gp-analytics Direction',
      package: 'ecosystem',
      status: 'planned',
      summary:
        'Rethinking the deprecated gp-analytics package with a cleaner, privacy-first, provider-agnostic Angular signal API.',
      highlights: [
        'Lightweight event & page-view tracking built on Angular Signals & functional providers',
        'Pluggable adapters (custom endpoint, Plausible, GA4, console debugger)',
        'Zero bundle bloat when unused'
      ]
    }
  ]
};

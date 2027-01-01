# `@generatedpixel/gp-ui` — Enterprise Angular UI Component Framework & Design System

[![CI - Build & Test](https://github.com/generated-pixel/gp-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/generated-pixel/gp-ui/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@generatedpixel/gp-ui.svg?style=flat&color=blue)](https://www.npmjs.com/package/@generatedpixel/gp-ui)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)

`@generatedpixel/gp-ui` is a production-quality, independent Angular component framework and design system built from the ground up for modern enterprise applications.

---

## Key Features

- **93 High-Performance Components**: Form controls, Buttons, Data presentation (`<gp-table>` with virtual scroll), Trees, Navigation, Dialogs/Overlays, Panels, Layout primitives, Feedback, and Media display.
- **Utility-First CSS Engine (`@generatedpixel/gp-css`)**: v2 JIT utility scanner & compiler featuring CSS-first `@theme`, `color-mix(in oklch, ...)`, `@container` & logical utilities, incremental caching, and PostCSS/Vite/esbuild/theme-manifest plugins.
- **Design-Token Theming Engine (`@generatedpixel/gp-ui-theme`)**: CSS-first OKLCH & `light-dark()` delta theming (~1–2 KB per theme) with unified `@layer gp.reset, gp.tokens, gp.theme, gp.compat, gp.components, gp.utilities`, 5 core + 11 extended themes, SSR zero-FOUC bootstrap, and `@generatedpixel/components` token bridge.
- **Icon Infrastructure (`@generatedpixel/gp-ui-icons` & `<gp-icon>`)**: Single-registry, reactive, SVG-sanitized icon system with 177 strictly typed (`GpIconName`) icons and opt-in minimal bundles via `provideGpIcons(..., { includeDefaults: false })`.
- **Unified Functional Bootstrap (`provideGpUI()`)**: Configure theme, global config, i18n namespaces, icons, and RTL direction in one call alongside `GpOverlayStackService`, `GpPlatformService` (SSR), `GpLiveAnnouncerService`, and `@generatedpixel/gp-ui/testing` harnesses.
- **BI, Reporting & Dashboards (`@generatedpixel/gp-analytics` & `@generatedpixel/gp-grid`)**: Multi-device dashboard studio (v3 JSON) and modular BI suite (semantic datasets, pivot grids, calculated measures).
- **Internationalization (i18n) & Bidirectional RTL**: Configurable translation bundles, date/number formatting, and instant RTL layout support.
- **Modern Angular Architecture**: Standalone components, `ChangeDetectionStrategy.OnPush`, Angular Signals, and typed Reactive Forms (`ControlValueAccessor`).
- **Accessibility (a11y)**: Built-in WCAG 2.1 compliance, ARIA roles, and Focus Trap infrastructure.
- **Developer Tooling**: Component generator CLI, automated linting, test runners, Storybook setup, and NPM release automation.

---

## Installation

Install the core suite and companion utility/theme packages into any Angular application:

```bash
npm install @generatedpixel/gp-ui @generatedpixel/gp-ui-theme @generatedpixel/gp-css @generatedpixel/gp-ui-icons
```

Detailed package guides:

- [`@generatedpixel/gp-ui`](packages/gp-ui/README.md): Enterprise Angular UI component framework with 93 standalone components (`./testing` and `./data` secondary entrypoints).
- [`@generatedpixel/gp-grid`](packages/gp-grid/README.md): Multi-device reactive draggable/resizable grid and dashboard layout engine with v3 JSON persistence.
- [`@generatedpixel/gp-rules`](packages/gp-rules/README.md): CSP-safe Business Rules Engine (`./core` headless entrypoint), Decision Tables, and schema-driven visual builder/inspector.
- [`@generatedpixel/gp-analytics`](packages/gp-analytics/README.md) *(Coming in v1.4.0)*: Modular BI, Reporting, Pivot Grid, and Dashboard Analytics Suite built on `gp-ui`, `gp-grid`, and `gp-rules`.
- `@generatedpixel/gp-a11y` *(Planned for v1.4.0)*: First-party native Accessibility Widget & Suite (our token-driven, zero-overlay alternative to accessiBe) with one-click accessibility profiles, typography/spacing scaling, dyslexia mode, contrast palettes, reading guide, and persistent preferences.
- [`@generatedpixel/gp-ui-theme`](packages/gp-ui-theme/README.md): CSS-first OKLCH delta theming, 16 built-in themes, SSR bootstrap, and `@generatedpixel/components` bridge.
- [`@generatedpixel/gp-css`](packages/gp-css/README.md): Utility-first JIT CSS engine v2 with `@theme`, PostCSS/Vite/esbuild plugins, and incremental caching.
- [`@generatedpixel/gp-ui-icons`](packages/gp-ui-icons/README.md): Single-registry SVG icon system with 177 typed icons (`GpIconName`) and `<gp-icon>`.

### Release Notes & Enterprise CI/CD Integration
- See [docs/RELEASE_1.3.0.md](docs/RELEASE_1.3.0.md) for full **v1.3.0 Release Notes & 1.2.0 → 1.3.0 Migration Guide**.
- See [docs/CICD_INTEGRATION.md](docs/CICD_INTEGRATION.md) for copy-pasteable **Azure Pipelines**, **Jenkins**, and **TeamCity** pipeline templates.

---

## Using `@generatedpixel/gp-css`

Include theme tokens and utility directives in your global `styles.css` or CSS entrypoint:

```css
@gp-css theme;
@gp-css base;
@gp-css components;
@gp-css utilities;
```

Or write custom utility classes directly in your templates using `gp-theme` tokens:

```html
<div class="flex items-center justify-between p-6 bg-panel glass rounded-2xl text-accent hover:shadow-glow">
  <span>gp-css + gp-ui + gp-theme</span>
  <gp-button label="Action" severity="primary" />
</div>
```

---

## Getting Started with `gp-ui`

### 1. Include Theming Styles

Import preset themes into your `styles.scss`:

```scss
/* styles.scss */
@import '@generatedpixel/gp-ui-theme/index.css';
```

Or switch themes and modes in TypeScript at runtime:

```typescript
import { GpThemeManager } from '@generatedpixel/gp-ui-theme';

// Switch theme ('default', 'ocean', 'emerald', 'sunset', 'amethyst', 'rose', 'nord', 'cyberpunk')
GpThemeManager.setTheme('ocean');

// Switch mode ('light', 'dark', or 'system')
GpThemeManager.setMode('dark');
```

### 2. Use in Standalone Angular Components

```typescript
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { GpButton, GpInputText, GpSelect, GpTable, GpColumn, GpToast, GpToastService } from '@generatedpixel/gp-ui';

@Component({
  selector: 'app-my-view',
  standalone: true,
  imports: [ReactiveFormsModule, GpButton, GpInputText, GpSelect, GpTable, GpColumn, GpToast],
  template: `
    <gp-toast />

    <h2>Customer Directory</h2>
    <gp-input-text [formControl]="searchControl" placeholder="Search..." [clearable]="true" />
    <gp-button label="Save Changes" severity="primary" (onClickEvent)="save()" />

    <gp-table [value]="customers" [paginator]="true" [rows]="5" [stripedRows]="true">
      <gp-column field="id" header="ID" width="5rem" />
      <gp-column field="name" header="Name" [sortable]="true" />
      <gp-column field="email" header="Email" />
      <gp-column field="status" header="Status" />
    </gp-table>
  `
})
export class MyView {
  searchControl = new FormControl('');
  customers = [
    { id: 1, name: 'Alice Cooper', email: 'alice@example.com', status: 'Active' },
    { id: 2, name: 'Bob Dylan', email: 'bob@example.com', status: 'Pending' }
  ];

  constructor(private toast: GpToastService) {}

  save(): void {
    this.toast.success('Saved', 'Customer records updated successfully.');
  }
}
```

---

## Monorepo Packages

### Active Packages
- **`@generatedpixel/gp-ui`**: Enterprise component library with 93 standalone Angular components (`./testing` and `./data` secondary entrypoints).
- **`@generatedpixel/gp-grid`**: Multi-device signal-driven draggable/resizable grid and dashboard layout engine.
- **`@generatedpixel/gp-rules`**: CSP-safe Business Rules Engine (`./core` headless entrypoint), Decision Tables, and visual builder/inspector.
- **`@generatedpixel/gp-analytics`**: Modular BI, Reporting, Pivot Grid, and Dashboard Analytics Suite (`./core` headless engine).
- **`@generatedpixel/gp-ui-theme`**: CSS-first OKLCH delta theming, 16 built-in themes, SSR bootstrap, and `@generatedpixel/components` bridge.
- **`@generatedpixel/gp-css`**: Utility-first CSS engine v2 & JIT compiler with `@theme`, incremental caching, and PostCSS/Vite/esbuild plugins.
- **`@generatedpixel/gp-ui-icons`**: Single-registry SVG icon system with 177 typed icons (`GpIconName`) and `<gp-icon>`.

---

## Developer Tooling Commands

| Command                             | Description                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------- |
| `npm run build`                     | Builds all monorepo packages (`gp-css`, `gp-ui-theme`, `gp-ui-icons`, `gp-ui`) and demo app |
| `npm run start`                     | Runs the interactive Demo & Documentation application locally                               |
| `npm run lint`                      | Validates architectural rules (Standalone, OnPush, isolation)                               |
| `npm run test`                      | Runs unit test suites (`gp-css` compiler tests & component spec verifications)              |
| `npm run generate component <name>` | Scaffolds a new component, test spec, story, and styles                                     |
| `npm run release`                   | Automates semantic version bump, changelog update, and packaging                            |

---

## License

MIT License. Created by Generated Pixel.

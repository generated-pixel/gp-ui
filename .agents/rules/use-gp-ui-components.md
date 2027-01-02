---
description: Always use @generatedpixel/gp-ui components instead of raw HTML controls across all packages and apps, creating new gp-ui components whenever a reusable primitive is missing.
---

# GP-UI Component Dogfooding Policy

- Always use existing `@generatedpixel/gp-ui` components (`GpButton`, `GpInputText`, `GpInputNumber`, `GpSelect`, `GpTextarea`, `GpChip`, `GpTag`, `GpBadge`, `GpEmptyState`, `GpSegmentedControl`, `GpLabel`, `GpIcon`, `GpCard`, etc.) instead of raw HTML elements (`<button>`, `<input>`, `<select>`, `<textarea>`, custom pills, badges, or empty-state placeholders) across all packages (`packages/*`) and apps (`apps/*`).
- Only keep native elements for non-UI semantic/structural primitives that `gp-ui` intentionally wraps or does not replace (e.g., data visualization SVG/chart hit targets, semantic table/tree structure where a dedicated `gp-ui` component is not applicable).
- If a needed UI control or reusable pattern does not yet exist in `@generatedpixel/gp-ui`, create a new reusable component in `packages/gp-ui` (exported via `packages/gp-ui/src/public-api.ts` and showcased in `apps/gp-ui-demo` per `demo-and-docs-sync.md`) rather than implementing one-off native HTML controls inside feature packages or apps.
- When binding reactive signals to `GpEditableBase` form controls (`GpInputText`, `GpInputNumber`, `GpSelect`, `GpTextarea`, etc.), use `[ngModel]` / `(ngModelChange)` with `FormsModule` so programmatic updates stay in sync.
- Declare `@generatedpixel/gp-ui` (and `@angular/forms` when using `FormsModule`) in `peerDependencies` for packages that consume `gp-ui` components, while keeping headless `/core` entry points free of Angular/UI imports.

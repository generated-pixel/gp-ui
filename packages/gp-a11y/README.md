# `@generatedpixel/gp-a11y`

First-party, token-native Angular 22.3+ Accessibility Widget & Suite — a zero-third-party-script alternative to overlay widgets like accessiBe, built directly on `@generatedpixel/gp-ui-theme` CSS tokens and Angular Signals.

## Features

- **One-Click Accessibility Profiles**: Seizure-Safe, Vision-Impaired, ADHD-Friendly, Cognitive & Dyslexia, Keyboard Navigation, and Screen Reader.
- **Content Adjustments**: Text scale (`85%`–`200%`), line-height scale, letter & word spacing, dyslexia-friendly typography, text alignment, highlight links, highlight headings, and hide decorative images.
- **Color & Contrast**: High contrast, dark contrast, light contrast, monochrome, invert, saturation controls, and SVG color-blindness filters (Protanopia, Deuteranopia, Tritanopia).
- **Orientation & Motor**: Pause animations globally, enhanced 3px focus ring, large cursor (black/white), interactive Reading Guide ruler, Reading Mask spotlight, and hover ARIA tooltips.
- **Components**: `<gp-a11y-widget>`, `<gp-a11y-skip-links>`, `<gp-a11y-reading-guide>`, `<gp-a11y-reading-mask>`.
- **Headless Entrypoint**: `@generatedpixel/gp-a11y/core` exports `GpA11yService`, `provideGpA11y()`, `GP_A11Y_PROFILES`, and all preference types with zero UI dependencies.

## Quick Start

```typescript
// app.config.ts
import { provideGpA11y } from '@generatedpixel/gp-a11y';

export const appConfig = {
  providers: [
    provideGpA11y({
      storageKey: 'my-app-a11y',
      statementUrl: '/accessibility-statement',
      contactEmail: 'accessibility@example.com'
    })
  ]
};
```

```scss
// styles.scss
@import '@generatedpixel/gp-a11y/styles.css';
```

```html
<!-- app.html -->
<gp-a11y-skip-links />
<gp-a11y-widget position="bottom-right" />
```

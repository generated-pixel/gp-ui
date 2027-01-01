# `@generatedpixel/gp-ui` v1.4.0 Release Notes (In Progress)

**Branch:** `1.4.0`  
**Headline Packages:** `@generatedpixel/gp-analytics` (GA) & `@generatedpixel/gp-a11y` (New)

---

## Highlights

### 1. `@generatedpixel/gp-a11y` — First-Party Native Accessibility Widget & Suite
Our own zero-third-party-script alternative to overlay widgets like accessiBe, built natively on `@generatedpixel/gp-ui-theme` CSS tokens and Angular Signals:
- **Floating `<gp-a11y-widget>`** (`Alt+A` shortcut, configurable corner, WCAG 2.1 AA dialog, Accessibility Statement panel, active adjustment count badge).
- **6 One-Click Accessibility Profiles**: Seizure Safe, Vision Impaired, ADHD Friendly, Cognitive & Dyslexia, Keyboard Navigation, and Screen Reader Assist.
- **Granular Controls**: Text scale (`85%`–`200%`), line-height, letter/word spacing, dyslexia-friendly font stack, text alignment, highlight links/headings, hide images, 6 contrast modes, 3 SVG color-blindness filters (Protanopia, Deuteranopia, Tritanopia), saturation, pause animations, enhanced 3px focus ring, large black/white cursors, `<gp-a11y-reading-guide>`, `<gp-a11y-reading-mask>`, and `<gp-a11y-skip-links>`.
- **Headless `@generatedpixel/gp-a11y/core`**: `GpA11yService`, `provideGpA11y()`, and persistent `localStorage` / custom storage adapter support.

### 2. `@generatedpixel/gp-analytics` — Modular BI, Reporting & Dashboard Suite (GA)
Promoted from v1.3.0 preview to full **1.4.0 GA**:
- **Headless `@generatedpixel/gp-analytics/core`**: `GpAnalyticsEngine` (pivot matrices, banded grouped reports with subtotals/grand totals, chart series with Top-N/percentages, calculated measures via `@generatedpixel/gp-rules/core`, CSV export) and `GpAnalyticsQueryService` (cross-filter bus + async `GpAnalyticsDataAdapter`).
- **5 Production BI Components**:
  - `<gp-pivot-grid>` (sortable, click-to-cross-filter, CSV export)
  - `<gp-tabular-report>` (grouped banded reports, subtotals, grand totals, search, CSV export)
  - `<gp-analytical-chart>` (zero-dependency SVG Bar, Horizontal Bar, Line, Donut & KPI charts with WCAG 2.1 AA keyboard access)
  - `<gp-filter-bar>` (synchronized dimension filter pills + reset)
  - `<gp-dashboard-designer>` (unified interactive BI studio with cross-filtering toggle & JSON export)

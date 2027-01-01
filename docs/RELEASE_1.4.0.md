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

### 2. `@generatedpixel/gp-analytics` — Modular BI Designer, Dashboards & Standalone Widgets (GA)
Promoted from v1.3.0 preview to full **1.4.0 GA** with three first-class modes:
- **Headless `@generatedpixel/gp-analytics/core`**: Hierarchical `GpAnalyticsCatalog` tree (`GpAnalyticsTableGroup` → `GpAnalyticsTable` → typed `GpAnalyticsField`), **multi-table joins** (`GpAnalyticsRelation` `left`/`inner` via `resolveJoinedTable()` & `executeCatalogQuery()`), `getAllowedAggregationsForType()`, tabular query execution (`executeQuery()`), pivot matrices, banded grouped reports, chart series, calculated measures via `@generatedpixel/gp-rules/core`, CSV export, and `GpAnalyticsQueryService`.
- **(a) `<gp-analytics-designer>`**: 3-pane BI Studio with collapsible Table Group Tree, join toggles, selectable typed fields, type-aware aggregations, Group By, Sort, Filter, Row Limit → live Tabular Output → interactive Widget Builder (`KPI`, `Bar`, `Horizontal Bar`, `Line`, `Donut`, `Pivot`, `Table`).
- **(b) `<gp-dashboard-designer>`**: Powered by `@generatedpixel/gp-grid` with View Mode & self-service **Design Mode** (drag-and-drop repositioning, edge/corner resizing, Desktop/Tablet/Mobile multi-device authoring, cross-filtering, and JSON export).
- **(c) `<gp-analytics-widget>`**: Universal standalone BI widget that works anywhere in an Angular template without a grid or dashboard (alongside `<gp-pivot-grid>`, `<gp-tabular-report>`, `<gp-analytical-chart>`, and `<gp-filter-bar>`).

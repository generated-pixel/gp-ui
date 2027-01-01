# `@generatedpixel/gp-analytics`

Modular Angular 22.3 **BI, Reporting, Pivot Grid & Dashboard Analytics Suite** built directly on `@generatedpixel/gp-ui`, `@generatedpixel/gp-grid`, and `@generatedpixel/gp-rules` (`GpExpressionEvaluator`).

## Installation

```bash
npm install @generatedpixel/gp-analytics @generatedpixel/gp-ui @generatedpixel/gp-grid @generatedpixel/gp-rules
```

## Entrypoints

- `@generatedpixel/gp-analytics` — UI components (`<gp-pivot-grid>`) + headless engine & query service.
- `@generatedpixel/gp-analytics/core` — Headless `GpAnalyticsEngine` (filtering, `sum`/`avg`/`count`/`min`/`max`/`distinctCount`, pivot matrices, CSP-safe formula measures) & `GpAnalyticsQueryService`.

## Quick Example

```html
<gp-pivot-grid
  title="Regional Quarterly Profit"
  [rows]="salesRows"
  [config]="{
    rowField: 'region',
    columnField: 'quarter',
    measure: { field: 'profit', label: 'Profit', aggregation: 'sum', formula: 'revenue - cost', format: 'currency' }
  }"
/>
```

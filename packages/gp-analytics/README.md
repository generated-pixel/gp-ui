# `@generatedpixel/gp-analytics`

> **Alpha Development Notice:** `@generatedpixel/gp-analytics` ships as an **Alpha** preview in `v1.4.0`. APIs, layouts, and features are under active development and targeted for general availability in **`v1.5.0`**.

Modular Angular 22.3+ Business Intelligence, Query & Widget Designer, Self-Service Dashboards, and Standalone BI Widgets — built on `@generatedpixel/gp-ui`, `@generatedpixel/gp-grid`, and `@generatedpixel/gp-rules/core`.

## Three First-Class Modes

1. **Interactive Query & Widget Designer (`<gp-analytics-designer>`)**
   - Hierarchical **Table Group Tree** (`GpAnalyticsCatalog` → `GpAnalyticsTableGroup` → `GpAnalyticsTable` → typed `GpAnalyticsField`).
   - **Multi-Table Joins** (`GpAnalyticsRelation` — `left` / `inner` joins with auto-prefixed fields).
   - **Type-Aware Aggregations** (`sum`/`avg`/`min`/`max`/`count`/`distinctCount` for numeric/currency/percent; `min`/`max`/`count`/`distinctCount` for dates; `count`/`distinctCount` for strings/booleans), Group By, Sorting, Filters, Row Limit, and live **Tabular Dataset Output** with CSV export.
   - **Create Widgets from Dataset**: Author `KPI`, `Bar`, `Horizontal Bar`, `Line`, `Donut`, `Pivot`, or `Table` widgets with live preview and push them onto a dashboard or embed standalone.

2. **Self-Service Dashboards (`<gp-dashboard-designer>`)**
   - Powered by `@generatedpixel/gp-grid` for full **drag-and-drop repositioning**, **edge/corner resizing**, **Desktop / Tablet / Mobile multi-device authoring**, widget locking/removal, click-to-cross-filter, and versioned JSON export.

3. **Standalone Widgets (`<gp-analytics-widget>`)**
   - Place any KPI, Chart, Pivot, or Table widget anywhere in an Angular template **without a grid or dashboard**.

## Headless Entrypoint (`@generatedpixel/gp-analytics/core`)

Exports `GpAnalyticsEngine`, `GpAnalyticsSerializer`, `GpAnalyticsQueryService`, `getAllowedAggregationsForType()`, and all schema/query/widget models with zero UI component dependencies.

## Versioned JSON Save / Load (`GpAnalyticsSerializer`)

Save and load every BI artifact as a validated `1.4.0` JSON envelope:
- `exportCatalogJson(catalog, { includeRows })` / `importCatalogJson(json)` — Tables, typed Fields, nested Table Groups, and Join Links (`relations`), with strict link validation (`validateCatalog()`).
- `exportDatasetJson(dataset)` / `importDatasetJson(json)` — Named saved dataset queries (including `joinIds`, `selectedFields`, `groupBy`, `filters`, `sort`, `limit`).
- `exportWidgetJson(widget)` / `importWidgetJson(json)` — Portable standalone or dashboard widgets.
- `exportDashboardJson(dashboard)` / `importDashboardJson(json)` — Dashboards including widgets, `gp-grid` layout coordinates, `deviceMode`, and filters.
- `exportWorkspaceJson(...)` / `importWorkspaceJson(json)` — Complete BI workspace bundle.

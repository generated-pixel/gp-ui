import {
  GP_ANALYTICS_SCHEMA_VERSION,
  GpAnalyticsCatalog,
  GpAnalyticsCatalogEnvelope,
  GpAnalyticsDashboardDefinition,
  GpAnalyticsDashboardEnvelope,
  GpAnalyticsDatasetEnvelope,
  GpAnalyticsTable,
  GpAnalyticsTableGroup,
  GpAnalyticsValidationResult,
  GpAnalyticsWidgetDefinition,
  GpAnalyticsWidgetEnvelope,
  GpAnalyticsWidgetLibrary,
  GpAnalyticsWidgetLibraryEnvelope,
  GpAnalyticsWorkspaceEnvelope,
  GpSavedDatasetDefinition
} from '../models/analytics.models';
import { GpAnalyticsEngine } from './analytics-engine';
import { generateAnalyticsId } from '../utils/uuid-v7';

/**
 * Versioned JSON serialization, deserialization, and schema validation utility for
 * `@generatedpixel/gp-analytics` (Catalogs/Tables/Fields/Groups/Joins, Datasets, Widgets, Dashboards, and Workspaces).
 */
export class GpAnalyticsSerializer {
  /**
   * Validates a `GpAnalyticsCatalog` — checks unique table IDs, typed fields, and ensures every
   * `relation` links existing tables and fields.
   */
  public static validateCatalog(catalog: GpAnalyticsCatalog | null | undefined): GpAnalyticsValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!catalog || typeof catalog !== 'object') {
      return { valid: false, errors: ['Catalog must be a valid object.'], warnings };
    }
    if (!catalog.id || !catalog.name) {
      errors.push('Catalog must include non-empty "id" and "name".');
    }

    const tables = GpAnalyticsEngine.getAllTables(catalog);
    if (tables.length === 0) {
      warnings.push('Catalog contains no tables.');
    }

    const tableMap = new Map(tables.map((t) => [t.id, t]));
    for (const t of tables) {
      if (!t.fields || t.fields.length === 0) {
        warnings.push(`Table "${t.id}" has no fields defined.`);
        continue;
      }
      const fieldIds = new Set<string>();
      for (const f of t.fields) {
        if (!f.id) {
          warnings.push(`Field "${f.field}" on table "${t.id}" is missing a UUID v7 "id".`);
        } else if (fieldIds.has(f.id)) {
          errors.push(`Duplicate field id "${f.id}" on table "${t.id}".`);
        } else {
          fieldIds.add(f.id);
        }
      }
    }

    for (const rel of catalog.relations ?? []) {
      const fromTable = tableMap.get(rel.fromTableId);
      const toTable = tableMap.get(rel.toTableId);
      if (!fromTable) {
        errors.push(`Relation "${rel.id}" references missing fromTableId "${rel.fromTableId}".`);
        continue;
      }
      if (!toTable) {
        errors.push(`Relation "${rel.id}" references missing toTableId "${rel.toTableId}".`);
        continue;
      }
      if (!fromTable.fields.some((f) => f.field === rel.fromField)) {
        errors.push(`Relation "${rel.id}" references missing field "${rel.fromField}" on table "${rel.fromTableId}".`);
      }
      if (!toTable.fields.some((f) => f.field === rel.toField)) {
        errors.push(`Relation "${rel.id}" references missing field "${rel.toField}" on table "${rel.toTableId}".`);
      }
    }

    return { valid: errors.length === 0, errors, warnings };
  }

  /**
   * Returns a normalized copy of `catalog` where every catalog, group, table, field, and relation
   * is guaranteed to have a UUID v7 `id` (preserving existing IDs).
   */
  public static ensureCatalogIds(catalog: GpAnalyticsCatalog): GpAnalyticsCatalog {
    const normalizeTable = (t: GpAnalyticsTable): GpAnalyticsTable => ({
      ...t,
      id: t.id || generateAnalyticsId(),
      fields: (t.fields ?? []).map((f) => ({
        ...f,
        id: f.id || generateAnalyticsId()
      }))
    });
    const normalizeGroup = (g: GpAnalyticsTableGroup): GpAnalyticsTableGroup => ({
      ...g,
      id: g.id || generateAnalyticsId(),
      tables: g.tables?.map(normalizeTable),
      children: g.children?.map(normalizeGroup)
    });
    return {
      ...catalog,
      id: catalog.id || generateAnalyticsId(),
      groups: catalog.groups?.map(normalizeGroup),
      tables: catalog.tables?.map(normalizeTable),
      relations: catalog.relations?.map((r) => ({
        ...r,
        id: r.id || generateAnalyticsId()
      }))
    };
  }

  // --- Catalog (Tables, Fields, Groups & Join Links) ---

  public static exportCatalogJson(catalog: GpAnalyticsCatalog, options: { includeRows?: boolean } = {}): string {
    const normalized = this.ensureCatalogIds(catalog);
    const includeRows = options.includeRows !== false;
    const stripRowsFromGroup = (g: GpAnalyticsTableGroup): GpAnalyticsTableGroup => ({
      ...g,
      tables: g.tables?.map((t) => ({ ...t, rows: includeRows ? t.rows : [] })),
      children: g.children?.map(stripRowsFromGroup)
    });

    const payload: GpAnalyticsCatalog = includeRows
      ? normalized
      : {
          ...normalized,
          groups: normalized.groups?.map(stripRowsFromGroup),
          tables: normalized.tables?.map((t) => ({ ...t, rows: [] }))
        };

    const envelope: GpAnalyticsCatalogEnvelope = {
      schemaVersion: GP_ANALYTICS_SCHEMA_VERSION,
      kind: 'gp-analytics-catalog',
      exportedAt: new Date().toISOString(),
      catalog: payload
    };
    return JSON.stringify(envelope, null, 2);
  }

  public static importCatalogJson(json: string): { catalog: GpAnalyticsCatalog; validation: GpAnalyticsValidationResult } {
    const parsed = JSON.parse(json);
    const catalog: GpAnalyticsCatalog =
      parsed?.kind === 'gp-analytics-catalog' && parsed.catalog ? parsed.catalog : parsed;
    const validation = this.validateCatalog(catalog);
    if (!validation.valid) {
      throw new Error(`Invalid gp-analytics catalog JSON: ${validation.errors.join('; ')}`);
    }
    return { catalog, validation };
  }

  // --- Datasets (Saved Queries) ---

  public static exportDatasetJson(dataset: GpSavedDatasetDefinition): string {
    const envelope: GpAnalyticsDatasetEnvelope = {
      schemaVersion: GP_ANALYTICS_SCHEMA_VERSION,
      kind: 'gp-analytics-dataset',
      exportedAt: new Date().toISOString(),
      dataset
    };
    return JSON.stringify(envelope, null, 2);
  }

  public static importDatasetJson(json: string): GpSavedDatasetDefinition {
    const parsed = JSON.parse(json);
    const dataset: GpSavedDatasetDefinition =
      parsed?.kind === 'gp-analytics-dataset' && parsed.dataset ? parsed.dataset : parsed;
    if (!dataset?.id || !dataset?.query?.tableId) {
      throw new Error('Invalid gp-analytics dataset JSON: missing "id" or "query.tableId".');
    }
    return dataset;
  }

  // --- Widgets ---

  public static exportWidgetJson(widget: GpAnalyticsWidgetDefinition): string {
    const envelope: GpAnalyticsWidgetEnvelope = {
      schemaVersion: GP_ANALYTICS_SCHEMA_VERSION,
      kind: 'gp-analytics-widget',
      exportedAt: new Date().toISOString(),
      widget
    };
    return JSON.stringify(envelope, null, 2);
  }

  public static importWidgetJson(json: string): GpAnalyticsWidgetDefinition {
    const parsed = JSON.parse(json);
    const widget: GpAnalyticsWidgetDefinition =
      parsed?.kind === 'gp-analytics-widget' && parsed.widget ? parsed.widget : parsed;
    if (!widget?.id || !widget?.kind) {
      throw new Error('Invalid gp-analytics widget JSON: missing "id" or "kind".');
    }
    return widget;
  }

  // --- Widget Libraries ---

  public static exportWidgetLibraryJson(library: GpAnalyticsWidgetLibrary): string {
    const envelope: GpAnalyticsWidgetLibraryEnvelope = {
      schemaVersion: GP_ANALYTICS_SCHEMA_VERSION,
      kind: 'gp-analytics-widget-library',
      exportedAt: new Date().toISOString(),
      library: {
        ...library,
        id: library.id || generateAnalyticsId(),
        widgets: library.widgets.map((w) => ({ ...w, id: w.id || generateAnalyticsId() }))
      }
    };
    return JSON.stringify(envelope, null, 2);
  }

  public static importWidgetLibraryJson(json: string): GpAnalyticsWidgetLibrary {
    const parsed = JSON.parse(json);
    const library: GpAnalyticsWidgetLibrary =
      parsed?.kind === 'gp-analytics-widget-library' && parsed.library ? parsed.library : parsed;
    if (!library?.id || !Array.isArray(library.widgets)) {
      throw new Error('Invalid gp-analytics widget library JSON: missing "id" or "widgets" array.');
    }
    return library;
  }

  // --- Dashboards ---

  public static exportDashboardJson(dashboard: GpAnalyticsDashboardDefinition): string {
    const envelope: GpAnalyticsDashboardEnvelope = {
      schemaVersion: GP_ANALYTICS_SCHEMA_VERSION,
      kind: 'gp-analytics-dashboard',
      exportedAt: new Date().toISOString(),
      dashboard
    };
    return JSON.stringify(envelope, null, 2);
  }

  public static importDashboardJson(json: string): GpAnalyticsDashboardDefinition {
    const parsed = JSON.parse(json);
    const dashboard: GpAnalyticsDashboardDefinition =
      parsed?.kind === 'gp-analytics-dashboard' && parsed.dashboard ? parsed.dashboard : parsed;
    if (!dashboard || !Array.isArray(dashboard.widgets)) {
      throw new Error('Invalid gp-analytics dashboard JSON: missing "widgets" array.');
    }
    return dashboard;
  }

  // --- Full Workspace Bundle ---

  public static exportWorkspaceJson(params: {
    catalog: GpAnalyticsCatalog;
    datasets?: GpSavedDatasetDefinition[];
    widgets?: GpAnalyticsWidgetDefinition[];
    widgetLibraries?: GpAnalyticsWidgetLibrary[];
    dashboards?: GpAnalyticsDashboardDefinition[];
  }): string {
    const envelope: GpAnalyticsWorkspaceEnvelope = {
      schemaVersion: GP_ANALYTICS_SCHEMA_VERSION,
      kind: 'gp-analytics-workspace',
      exportedAt: new Date().toISOString(),
      catalog: params.catalog,
      datasets: params.datasets ?? [],
      widgets: params.widgets ?? [],
      widgetLibraries: params.widgetLibraries ?? [],
      dashboards: params.dashboards ?? []
    };
    return JSON.stringify(envelope, null, 2);
  }

  public static importWorkspaceJson(json: string): GpAnalyticsWorkspaceEnvelope {
    const parsed = JSON.parse(json) as Partial<GpAnalyticsWorkspaceEnvelope>;
    if (parsed?.kind !== 'gp-analytics-workspace' || !parsed.catalog) {
      throw new Error('Invalid gp-analytics workspace JSON envelope.');
    }
    const validation = this.validateCatalog(parsed.catalog);
    if (!validation.valid) {
      throw new Error(`Invalid workspace catalog: ${validation.errors.join('; ')}`);
    }
    return {
      schemaVersion: parsed.schemaVersion || GP_ANALYTICS_SCHEMA_VERSION,
      kind: 'gp-analytics-workspace',
      exportedAt: parsed.exportedAt || new Date().toISOString(),
      catalog: parsed.catalog,
      datasets: Array.isArray(parsed.datasets) ? parsed.datasets : [],
      widgets: Array.isArray(parsed.widgets) ? parsed.widgets : [],
      widgetLibraries: Array.isArray(parsed.widgetLibraries) ? parsed.widgetLibraries : [],
      dashboards: Array.isArray(parsed.dashboards) ? parsed.dashboards : []
    };
  }
}

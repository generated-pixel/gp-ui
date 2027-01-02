export type GpAggregationType = 'none' | 'sum' | 'avg' | 'count' | 'min' | 'max' | 'distinctCount';

export type GpAnalyticsFieldDataType = 'string' | 'number' | 'currency' | 'percent' | 'date' | 'boolean';

/**
 * Returns the valid aggregation functions for a given field data type.
 */
export function getAllowedAggregationsForType(dataType: GpAnalyticsFieldDataType): GpAggregationType[] {
  switch (dataType) {
    case 'number':
    case 'currency':
    case 'percent':
      return ['none', 'sum', 'avg', 'min', 'max', 'count', 'distinctCount'];
    case 'date':
      return ['none', 'min', 'max', 'count', 'distinctCount'];
    case 'string':
    case 'boolean':
    default:
      return ['none', 'count', 'distinctCount'];
  }
}

export interface GpAnalyticsField {
  /** Unique RFC 9562 UUID v7 identifier for this field. */
  id?: string;
  /** Column key in the table's row objects. */
  field: string;
  /** Human-readable display label. */
  label: string;
  /** Semantic data type controlling allowed aggregations, formatting, and filter operators. */
  dataType: GpAnalyticsFieldDataType;
  /** Optional default aggregation when used as a measure. */
  defaultAggregation?: GpAggregationType;
  /** Optional CSP-safe formula evaluated via `@generatedpixel/gp-rules/core`. */
  formula?: string;
  /** Optional description / tooltip for the designer field tree. */
  description?: string;
}

export interface GpAnalyticsTable<T extends Record<string, any> = Record<string, any>> {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  fields: GpAnalyticsField[];
  rows: T[];
}

/**
 * Hierarchical folder/group of tables rendered as an expandable tree in `<gp-analytics-designer>`.
 */
export interface GpAnalyticsTableGroup {
  id: string;
  name: string;
  icon?: string;
  expanded?: boolean;
  tables?: GpAnalyticsTable[];
  children?: GpAnalyticsTableGroup[];
}

export const GP_ANALYTICS_SCHEMA_VERSION = '1.4.0' as const;

export type GpAnalyticsCardinality = 'one-to-one' | 'many-to-one' | 'one-to-many' | 'many-to-many';

/**
 * Declarative join/relationship link between two tables in a `GpAnalyticsCatalog`.
 * Tables can only be joined in the Designer or Engine when a valid link exists here.
 */
export interface GpAnalyticsRelation {
  /** Unique RFC 9562 UUID v7 identifier for this link. */
  id: string;
  name?: string;
  fromTableId: string;
  fromField: string;
  /** Optional UUID v7 reference to the source `GpAnalyticsField.id`. */
  fromFieldId?: string;
  toTableId: string;
  toField: string;
  /** Optional UUID v7 reference to the target `GpAnalyticsField.id`. */
  toFieldId?: string;
  joinType?: 'left' | 'inner';
  cardinality?: GpAnalyticsCardinality;
  /** When true (default), the link can be traversed from either table. */
  bidirectional?: boolean;
}

/**
 * Named saved dataset definition (portable query over a catalog table + optional joins).
 */
export interface GpSavedDatasetDefinition {
  id: string;
  name: string;
  description?: string;
  query: GpAnalyticsQuery;
}

/**
 * Portable layout coordinates for a widget on a dashboard grid.
 */
export interface GpDashboardLayoutItem {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  locked?: boolean;
}

/**
 * Complete serializable dashboard definition.
 */
export interface GpAnalyticsDashboardDefinition {
  id: string;
  name: string;
  description?: string;
  catalogId?: string;
  deviceMode?: 'desktop' | 'tablet' | 'mobile' | 'auto' | (string & {});
  widgets: GpAnalyticsWidgetDefinition[];
  layout?: GpDashboardLayoutItem[];
  filters?: GpAnalyticsFilter[];
}

export interface GpAnalyticsCatalogEnvelope {
  schemaVersion: string;
  kind: 'gp-analytics-catalog';
  exportedAt: string;
  catalog: GpAnalyticsCatalog;
}

export interface GpAnalyticsDatasetEnvelope {
  schemaVersion: string;
  kind: 'gp-analytics-dataset';
  exportedAt: string;
  dataset: GpSavedDatasetDefinition;
}

export interface GpAnalyticsWidgetEnvelope {
  schemaVersion: string;
  kind: 'gp-analytics-widget';
  exportedAt: string;
  widget: GpAnalyticsWidgetDefinition;
}

/**
 * Named collection of reusable BI widgets that dashboards can browse and drag/add to layouts.
 */
export interface GpAnalyticsWidgetLibrary {
  id: string;
  name: string;
  description?: string;
  widgets: GpAnalyticsWidgetDefinition[];
}

export interface GpAnalyticsWidgetLibraryEnvelope {
  schemaVersion: string;
  kind: 'gp-analytics-widget-library';
  exportedAt: string;
  library: GpAnalyticsWidgetLibrary;
}

export interface GpAnalyticsDashboardEnvelope {
  schemaVersion: string;
  kind: 'gp-analytics-dashboard';
  exportedAt: string;
  dashboard: GpAnalyticsDashboardDefinition;
}

export interface GpAnalyticsWorkspaceEnvelope {
  schemaVersion: string;
  kind: 'gp-analytics-workspace';
  exportedAt: string;
  catalog: GpAnalyticsCatalog;
  datasets: GpSavedDatasetDefinition[];
  widgets: GpAnalyticsWidgetDefinition[];
  widgetLibraries?: GpAnalyticsWidgetLibrary[];
  dashboards: GpAnalyticsDashboardDefinition[];
}

export interface GpAnalyticsValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Root semantic catalog containing grouped tables (tree), flat tables, and optional table joins.
 */
export interface GpAnalyticsCatalog {
  id: string;
  name: string;
  groups?: GpAnalyticsTableGroup[];
  tables?: GpAnalyticsTable[];
  relations?: GpAnalyticsRelation[];
}

export interface GpAnalyticsDimension {
  field: string;
  label: string;
  type?: 'string' | 'date' | 'boolean';
}

export interface GpAnalyticsMeasure {
  field: string;
  label: string;
  aggregation: Exclude<GpAggregationType, 'none'>;
  /** Optional CSP-safe formula evaluated via `@generatedpixel/gp-rules` `GpExpressionEvaluator` */
  formula?: string;
  format?: 'number' | 'currency' | 'percent';
}

export interface GpAnalyticsDataset<T extends Record<string, any> = Record<string, any>> {
  id: string;
  name: string;
  dimensions: GpAnalyticsDimension[];
  measures: GpAnalyticsMeasure[];
  rows: T[];
}

export interface GpAnalyticsFilter {
  field: string;
  operator: 'eq' | 'neq' | 'in' | 'contains' | 'gt' | 'gte' | 'lt' | 'lte';
  value: any;
}

export interface GpQuerySelectedField {
  field: string;
  /** Optional source table ID for multi-table pick-and-choose queries. */
  tableId?: string;
  label?: string;
  aggregation?: GpAggregationType;
}

export interface GpQuerySort {
  field: string;
  direction: 'asc' | 'desc';
}

/**
 * Declarative dataset query authored in `<gp-analytics-designer>` or bound directly to a widget.
 */
export interface GpAnalyticsQuery {
  tableId: string;
  /** Optional relation IDs from `catalog.relations` to join onto `tableId`. */
  joinIds?: string[];
  selectedFields: GpQuerySelectedField[];
  groupBy?: string[];
  filters?: GpAnalyticsFilter[];
  sort?: GpQuerySort[];
  limit?: number;
}

export interface GpTabularColumn {
  field: string;
  label: string;
  dataType: GpAnalyticsFieldDataType;
  aggregation?: GpAggregationType;
}

export interface GpTabularQueryResult {
  tableId: string;
  columns: GpTabularColumn[];
  rows: Record<string, any>[];
  totalRows: number;
  summaryTotals: Record<string, number>;
}

export interface GpPivotConfig {
  rowField: string;
  columnField?: string;
  measure: GpAnalyticsMeasure;
  sortBy?: 'key' | 'total';
  sortDirection?: 'asc' | 'desc';
}

export interface GpPivotRow {
  key: string;
  cells: Record<string, number>;
  total: number;
}

export interface GpPivotResult {
  rowField: string;
  columnField?: string;
  columns: string[];
  rows: GpPivotRow[];
  columnTotals: Record<string, number>;
  grandTotal: number;
}

export interface GpReportColumn {
  field: string;
  header: string;
  format?: 'text' | 'number' | 'currency' | 'percent' | 'date';
  aggregation?: Exclude<GpAggregationType, 'none'>;
  formula?: string;
  align?: 'left' | 'right';
}

export interface GpReportConfig {
  columns: GpReportColumn[];
  groupBy?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  searchQuery?: string;
}

export interface GpReportGroup {
  key: string;
  rows: Record<string, any>[];
  subtotals: Record<string, number>;
}

export interface GpReportResult {
  groups: GpReportGroup[];
  totalRows: number;
  grandTotals: Record<string, number>;
}

export type GpAnalyticalChartType = 'bar' | 'horizontal-bar' | 'line' | 'donut' | 'kpi';

export interface GpChartConfig {
  type: GpAnalyticalChartType;
  dimensionField: string;
  measure: GpAnalyticsMeasure;
  topN?: number;
  sortDirection?: 'asc' | 'desc';
}

export interface GpChartPoint {
  label: string;
  value: number;
  percent: number;
  color: string;
}

export interface GpChartSeriesResult {
  points: GpChartPoint[];
  total: number;
  maxValue: number;
}

export type GpAnalyticsWidgetKind = 'kpi' | 'bar' | 'horizontal-bar' | 'line' | 'donut' | 'table' | 'pivot';

/**
 * Portable widget definition that can be rendered standalone via `<gp-analytics-widget>`
 * OR placed inside a `<gp-dashboard-designer>` / `@generatedpixel/gp-grid` dashboard.
 */
export interface GpAnalyticsWidgetDefinition {
  id: string;
  title: string;
  subtitle?: string;
  kind: GpAnalyticsWidgetKind;
  colSpan?: 1 | 2;
  /** Underlying dataset query (tableId, selected fields, groupBy, aggregations, sort, filters). */
  query?: GpAnalyticsQuery;
  /** Optional direct tableId when not using a full query object. */
  tableId?: string;
  /** Dimension field used for chart X-axis / donut slices / pivot rows. */
  dimensionField?: string;
  /** Secondary dimension field used for pivot columns. */
  columnField?: string;
  /** Primary measure field used for KPI / chart / pivot values. */
  measureField?: string;
  /** Aggregation applied to `measureField`. */
  aggregation?: Exclude<GpAggregationType, 'none'>;
  /** Optional Top-N limit for charts. */
  topN?: number;
}

export interface GpDashboardWidgetConfig {
  id: string;
  title: string;
  kind: 'kpi' | 'chart' | 'pivot' | 'report';
  colSpan?: 1 | 2;
  chartConfig?: GpChartConfig;
  pivotConfig?: GpPivotConfig;
  reportConfig?: GpReportConfig;
}

export interface GpAnalyticsDataAdapter<T extends Record<string, any> = Record<string, any>> {
  fetchRows(datasetId: string, filters: GpAnalyticsFilter[]): Promise<T[]>;
}

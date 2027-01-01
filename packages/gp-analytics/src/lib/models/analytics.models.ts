export type GpAggregationType = 'sum' | 'avg' | 'count' | 'min' | 'max' | 'distinctCount';

export interface GpAnalyticsDimension {
  field: string;
  label: string;
  type?: 'string' | 'date' | 'boolean';
}

export interface GpAnalyticsMeasure {
  field: string;
  label: string;
  aggregation: GpAggregationType;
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
  aggregation?: GpAggregationType;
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

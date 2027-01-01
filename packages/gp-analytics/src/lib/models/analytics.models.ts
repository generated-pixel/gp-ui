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

import { GpExpressionEvaluator } from '@generatedpixel/gp-rules/core';
import {
  GpAggregationType,
  GpAnalyticsFilter,
  GpAnalyticsMeasure,
  GpChartConfig,
  GpChartPoint,
  GpChartSeriesResult,
  GpPivotConfig,
  GpPivotResult,
  GpPivotRow,
  GpReportColumn,
  GpReportConfig,
  GpReportGroup,
  GpReportResult
} from '../models/analytics.models';

const DEFAULT_CHART_PALETTE = [
  'var(--gp-color-primary, #4f46e5)',
  'var(--gp-color-secondary, #0369a1)',
  'var(--gp-color-success, #15803d)',
  'var(--gp-color-warning, #b45309)',
  'var(--gp-color-danger, #dc2626)',
  '#7c3aed',
  '#0891b2',
  '#db2777'
];

/**
 * Headless BI aggregation, filtering, calculated-measure, reporting, charting,
 * pivot matrix, and CSV export engine.
 */
export class GpAnalyticsEngine {
  public static filterRows<T extends Record<string, any>>(rows: T[], filters: GpAnalyticsFilter[]): T[] {
    if (!filters || filters.length === 0) {
      return rows;
    }
    return rows.filter((row) =>
      filters.every((f) => {
        const val = row[f.field];
        switch (f.operator) {
          case 'eq':
            return val === f.value;
          case 'neq':
            return val !== f.value;
          case 'in':
            return Array.isArray(f.value) && (f.value.length === 0 || f.value.includes(val));
          case 'contains':
            return val != null && String(val).toLowerCase().includes(String(f.value).toLowerCase());
          case 'gt':
          case 'gte':
          case 'lt':
          case 'lte': {
            if (val === null || val === undefined || val === '') {
              return false;
            }
            const num = Number(val);
            const target = Number(f.value);
            if (!Number.isFinite(num) || !Number.isFinite(target)) {
              return false;
            }
            if (f.operator === 'gt') {
              return num > target;
            }
            if (f.operator === 'gte') {
              return num >= target;
            }
            if (f.operator === 'lt') {
              return num < target;
            }
            return num <= target;
          }
          default:
            return true;
        }
      })
    );
  }

  public static evaluateMeasureValue(row: Record<string, any>, measure: Pick<GpAnalyticsMeasure, 'field' | 'formula'>): unknown {
    if (measure.formula) {
      try {
        return GpExpressionEvaluator.evaluate(measure.formula, row);
      } catch {
        return null;
      }
    }
    return row[measure.field];
  }

  public static aggregate(values: unknown[], type: GpAggregationType): number {
    if (values.length === 0) {
      return 0;
    }

    if (type === 'count') {
      let count = 0;
      for (let i = 0; i < values.length; i++) {
        if (values[i] !== null && values[i] !== undefined) {
          count++;
        }
      }
      return count;
    }

    if (type === 'distinctCount') {
      const seen = new Set<unknown>();
      for (let i = 0; i < values.length; i++) {
        if (values[i] !== null && values[i] !== undefined) {
          seen.add(values[i]);
        }
      }
      return seen.size;
    }

    let sum = 0;
    let count = 0;
    let min = Infinity;
    let max = -Infinity;

    for (let i = 0; i < values.length; i++) {
      const raw = values[i];
      if (raw === null || raw === undefined || raw === '') {
        continue;
      }
      const n = Number(raw);
      if (!Number.isFinite(n)) {
        continue;
      }
      sum += n;
      count++;
      if (n < min) {
        min = n;
      }
      if (n > max) {
        max = n;
      }
    }

    if (count === 0) {
      return 0;
    }

    switch (type) {
      case 'sum':
        return sum;
      case 'avg':
        return sum / count;
      case 'min':
        return min;
      case 'max':
        return max;
      default:
        return 0;
    }
  }

  public static formatValue(val: unknown, format?: 'text' | 'number' | 'currency' | 'percent' | 'date'): string {
    if (val === null || val === undefined) {
      return '';
    }
    if (format === 'text' || !format) {
      if (typeof val === 'number') {
        return Number.isInteger(val) ? String(val) : val.toFixed(2);
      }
      return String(val);
    }
    if (format === 'date') {
      const d = val instanceof Date ? val : new Date(String(val));
      return isNaN(d.getTime()) ? String(val) : d.toLocaleDateString();
    }
    const num = Number(val);
    if (!Number.isFinite(num)) {
      return String(val);
    }
    if (format === 'currency') {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(
        num
      );
    }
    if (format === 'percent') {
      return `${(num * 100).toFixed(1)}%`;
    }
    return Number.isInteger(num) ? num.toLocaleString() : num.toFixed(2);
  }

  public static computePivot<T extends Record<string, any>>(
    rows: T[],
    config: GpPivotConfig,
    filters: GpAnalyticsFilter[] = []
  ): GpPivotResult {
    const filtered = this.filterRows(rows, filters);
    const colKeySet = new Set<string>();
    const rowBuckets = new Map<string, Map<string, unknown[]>>();

    for (const row of filtered) {
      const rKey = String(row[config.rowField] ?? '(Blank)');
      const cKey = config.columnField ? String(row[config.columnField] ?? '(Blank)') : config.measure.label;
      colKeySet.add(cKey);

      let colMap = rowBuckets.get(rKey);
      if (!colMap) {
        colMap = new Map();
        rowBuckets.set(rKey, colMap);
      }
      let bucket = colMap.get(cKey);
      if (!bucket) {
        bucket = [];
        colMap.set(cKey, bucket);
      }
      bucket.push(this.evaluateMeasureValue(row, config.measure));
    }

    const columns = Array.from(colKeySet).sort();
    const columnTotals: Record<string, number> = {};
    const columnAllValues: Record<string, unknown[]> = {};
    for (const c of columns) {
      columnTotals[c] = 0;
      columnAllValues[c] = [];
    }

    const pivotRows: GpPivotRow[] = [];
    const allValues: unknown[] = [];

    for (const [key, colMap] of Array.from(rowBuckets.entries())) {
      const cells: Record<string, number> = {};
      const rowValues: unknown[] = [];
      for (const c of columns) {
        const vals = colMap.get(c) ?? [];
        cells[c] = this.aggregate(vals, config.measure.aggregation);
        for (let i = 0; i < vals.length; i++) {
          rowValues.push(vals[i]);
          columnAllValues[c].push(vals[i]);
          allValues.push(vals[i]);
        }
      }
      pivotRows.push({
        key,
        cells,
        total: this.aggregate(rowValues, config.measure.aggregation)
      });
    }

    const sortBy = config.sortBy ?? 'key';
    const dir = config.sortDirection === 'desc' ? -1 : 1;
    pivotRows.sort((a, b) => (sortBy === 'total' ? (a.total - b.total) * dir : a.key.localeCompare(b.key) * dir));

    for (const c of columns) {
      columnTotals[c] = this.aggregate(columnAllValues[c], config.measure.aggregation);
    }

    return {
      rowField: config.rowField,
      columnField: config.columnField,
      columns,
      rows: pivotRows,
      columnTotals,
      grandTotal: this.aggregate(allValues, config.measure.aggregation)
    };
  }

  public static computeReport<T extends Record<string, any>>(
    rows: T[],
    config: GpReportConfig,
    filters: GpAnalyticsFilter[] = []
  ): GpReportResult {
    let working = this.filterRows(rows, filters).map((row) => {
      const enriched: Record<string, any> = { ...row };
      for (const col of config.columns) {
        if (col.formula) {
          enriched[col.field] = this.evaluateMeasureValue(row, { field: col.field, formula: col.formula });
        }
      }
      return enriched;
    });

    const query = (config.searchQuery || '').trim().toLowerCase();
    if (query) {
      working = working.filter((row) =>
        config.columns.some((col) => {
          const val = row[col.field];
          return val != null && String(val).toLowerCase().includes(query);
        })
      );
    }

    if (config.sortBy) {
      const sortField = config.sortBy;
      const dir = config.sortDirection === 'desc' ? -1 : 1;
      working.sort((a, b) => {
        const av = a[sortField];
        const bv = b[sortField];
        if (typeof av === 'number' && typeof bv === 'number') {
          return (av - bv) * dir;
        }
        return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
      });
    }

    const computeTotals = (subset: Record<string, any>[]): Record<string, number> => {
      const totals: Record<string, number> = {};
      for (const col of config.columns) {
        if (col.aggregation) {
          totals[col.field] = this.aggregate(
            subset.map((r) => r[col.field]),
            col.aggregation
          );
        }
      }
      return totals;
    };

    const groups: GpReportGroup[] = [];
    if (config.groupBy) {
      const bucketMap = new Map<string, Record<string, any>[]>();
      for (const row of working) {
        const key = String(row[config.groupBy] ?? '(Blank)');
        let list = bucketMap.get(key);
        if (!list) {
          list = [];
          bucketMap.set(key, list);
        }
        list.push(row);
      }
      for (const [key, groupRows] of Array.from(bucketMap.entries()).sort(([a], [b]) => a.localeCompare(b))) {
        groups.push({ key, rows: groupRows, subtotals: computeTotals(groupRows) });
      }
    } else {
      groups.push({ key: '', rows: working, subtotals: {} });
    }

    return {
      groups,
      totalRows: working.length,
      grandTotals: computeTotals(working)
    };
  }

  public static computeChartSeries<T extends Record<string, any>>(
    rows: T[],
    config: GpChartConfig,
    filters: GpAnalyticsFilter[] = []
  ): GpChartSeriesResult {
    const filtered = this.filterRows(rows, filters);
    const buckets = new Map<string, unknown[]>();

    for (const row of filtered) {
      const key = String(row[config.dimensionField] ?? '(Blank)');
      let list = buckets.get(key);
      if (!list) {
        list = [];
        buckets.set(key, list);
      }
      list.push(this.evaluateMeasureValue(row, config.measure));
    }

    let entries = Array.from(buckets.entries()).map(([label, vals]) => ({
      label,
      value: this.aggregate(vals, config.measure.aggregation)
    }));

    if (config.sortDirection === 'asc') {
      entries.sort((a, b) => a.value - b.value);
    } else if (config.sortDirection === 'desc') {
      entries.sort((a, b) => b.value - a.value);
    }

    if (config.topN && config.topN > 0 && entries.length > config.topN) {
      entries = entries.slice(0, config.topN);
    }

    const total = entries.reduce((acc, item) => acc + item.value, 0);
    const maxValue = entries.reduce((acc, item) => Math.max(acc, item.value), 0);

    const points: GpChartPoint[] = entries.map((item, idx) => ({
      label: item.label,
      value: item.value,
      percent: total > 0 ? item.value / total : 0,
      color: DEFAULT_CHART_PALETTE[idx % DEFAULT_CHART_PALETTE.length]
    }));

    return { points, total, maxValue };
  }

  public static exportPivotToCsv(pivot: GpPivotResult): string {
    const escapeCell = (val: unknown): string => {
      const s = String(val ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = [pivot.rowField, ...pivot.columns, 'Total'].map(escapeCell).join(',');
    const body = pivot.rows.map((r) => [r.key, ...pivot.columns.map((c) => r.cells[c] ?? 0), r.total].map(escapeCell).join(','));
    const footer = ['Grand Total', ...pivot.columns.map((c) => pivot.columnTotals[c] ?? 0), pivot.grandTotal]
      .map(escapeCell)
      .join(',');
    return [header, ...body, footer].join('\n');
  }

  public static exportRowsToCsv(rows: Record<string, any>[], columns: GpReportColumn[]): string {
    const escapeCell = (val: unknown): string => {
      const s = String(val ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = columns.map((c) => escapeCell(c.header)).join(',');
    const body = rows.map((row) => columns.map((c) => escapeCell(row[c.field])).join(','));
    return [header, ...body].join('\n');
  }
}

import { GpExpressionEvaluator } from '@generatedpixel/gp-rules/core';
import {
  GpAggregationType,
  GpAnalyticsFilter,
  GpAnalyticsMeasure,
  GpPivotConfig,
  GpPivotResult,
  GpPivotRow
} from '../models/analytics.models';

/**
 * Headless BI aggregation, filtering, calculated-measure, and pivot matrix engine.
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
            return Array.isArray(f.value) && f.value.includes(val);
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

  public static evaluateMeasureValue(row: Record<string, any>, measure: GpAnalyticsMeasure): unknown {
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

    for (const [key, colMap] of Array.from(rowBuckets.entries()).sort(([a], [b]) => a.localeCompare(b))) {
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
}

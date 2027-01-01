import { GpExpressionEvaluator } from '@generatedpixel/gp-rules/core';
import {
  GpAggregationType,
  GpAnalyticsCatalog,
  GpAnalyticsField,
  GpAnalyticsFieldDataType,
  GpAnalyticsFilter,
  GpAnalyticsMeasure,
  GpAnalyticsQuery,
  GpAnalyticsRelation,
  GpAnalyticsTable,
  GpAnalyticsTableGroup,
  GpChartConfig,
  GpChartPoint,
  GpChartSeriesResult,
  GpPivotConfig,
  GpPivotResult,
  GpPivotRow,
  GpReportColumn,
  GpReportConfig,
  GpReportGroup,
  GpReportResult,
  GpTabularColumn,
  GpTabularQueryResult,
  getAllowedAggregationsForType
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
 * Headless BI schema, query execution, aggregation, filtering, calculated-measure,
 * reporting, charting, pivot matrix, and CSV export engine.
 */
export class GpAnalyticsEngine {
  /**
   * Flattens all tables from a hierarchical `GpAnalyticsCatalog` (tree groups + top-level tables).
   */
  public static getAllTables(catalog: GpAnalyticsCatalog | null | undefined): GpAnalyticsTable[] {
    if (!catalog) {
      return [];
    }
    const result: GpAnalyticsTable[] = [];
    const seen = new Set<string>();
    const pushTable = (t: GpAnalyticsTable): void => {
      if (!seen.has(t.id)) {
        seen.add(t.id);
        result.push(t);
      }
    };
    const walkGroup = (group: GpAnalyticsTableGroup): void => {
      if (group.tables) {
        for (const t of group.tables) {
          pushTable(t);
        }
      }
      if (group.children) {
        for (const child of group.children) {
          walkGroup(child);
        }
      }
    };
    if (catalog.groups) {
      for (const g of catalog.groups) {
        walkGroup(g);
      }
    }
    if (catalog.tables) {
      for (const t of catalog.tables) {
        pushTable(t);
      }
    }
    return result;
  }

  public static findTable(catalog: GpAnalyticsCatalog | null | undefined, tableId: string): GpAnalyticsTable | undefined {
    return this.getAllTables(catalog).find((t) => t.id === tableId);
  }

  /**
   * Returns all declared relations accessible from `tableId`.
   * Bidirectional links (default `bidirectional !== false`) can be traversed from either table,
   * automatically normalizing `fromTableId` / `toTableId` relative to `tableId`.
   */
  public static getRelationsForTable(
    catalog: GpAnalyticsCatalog | null | undefined,
    tableId: string
  ): GpAnalyticsRelation[] {
    if (!catalog?.relations || !tableId) {
      return [];
    }
    const out: GpAnalyticsRelation[] = [];
    for (const rel of catalog.relations) {
      if (rel.fromTableId === tableId) {
        out.push(rel);
      } else if (rel.toTableId === tableId && rel.bidirectional !== false) {
        out.push({
          ...rel,
          name: rel.name || `${rel.fromTableId} (${(rel.joinType || 'left').toUpperCase()})`,
          fromTableId: rel.toTableId,
          fromField: rel.toField,
          toTableId: rel.fromTableId,
          toField: rel.fromField
        });
      }
    }
    return out;
  }

  /**
   * Computes which table IDs are eligible for field selection given the set of currently
   * selected table IDs.
   * - When `selectedTableIds` is empty, ALL tables in the catalog are enabled.
   * - Otherwise, only tables already in `selectedTableIds` AND tables directly joined to
   *   at least one table in `selectedTableIds` (via `catalog.relations`) are enabled.
   */
  public static getEnabledTableIds(
    catalog: GpAnalyticsCatalog | null | undefined,
    selectedTableIds: Iterable<string>
  ): Set<string> {
    const allTables = this.getAllTables(catalog);
    const selected = new Set(selectedTableIds);
    if (selected.size === 0) {
      return new Set(allTables.map((t) => t.id));
    }

    const enabled = new Set<string>(selected);
    for (const tableId of selected) {
      const rels = this.getRelationsForTable(catalog, tableId);
      for (const rel of rels) {
        enabled.add(rel.toTableId);
      }
    }
    return enabled;
  }

  /**
   * Materializes a virtual `GpAnalyticsTable` by joining selected relations onto `baseTableId`.
   * Supports multi-hop joins (e.g. A -> B -> C) as long as each hop is connected via `catalog.relations`.
   * Joined columns are prefixed with `<toTableId>.<field>` to prevent collisions.
   */
  public static resolveJoinedTable(
    catalog: GpAnalyticsCatalog | null | undefined,
    baseTableId: string,
    joinIds?: string[]
  ): GpAnalyticsTable | undefined {
    const base = this.findTable(catalog, baseTableId);
    if (!base) {
      return undefined;
    }
    if (!joinIds || joinIds.length === 0 || !catalog?.relations?.length) {
      return base;
    }

    const remainingIds = new Set(joinIds);
    const joinedTables = new Set<string>([baseTableId]);
    const mergedFields: GpAnalyticsField[] = [...base.fields];
    let workingRows: Record<string, any>[] = base.rows.map((r) => ({ ...r }));

    let progress = true;
    while (progress && remainingIds.size > 0) {
      progress = false;
      for (const currentTableId of Array.from(joinedTables)) {
        const candidates = this.getRelationsForTable(catalog, currentTableId).filter(
          (r) => remainingIds.has(r.id) && !joinedTables.has(r.toTableId)
        );

        for (const rel of candidates) {
          const targetTable = this.findTable(catalog, rel.toTableId);
          remainingIds.delete(rel.id);
          if (!targetTable) {
            continue;
          }

          // Build lookup index on target table
          const lookup = new Map<string, Record<string, any>>();
          for (const tRow of targetTable.rows) {
            const key = tRow[rel.toField];
            if (key !== null && key !== undefined && !lookup.has(String(key))) {
              lookup.set(String(key), tRow);
            }
          }

          // Append prefixed target fields
          for (const tf of targetTable.fields) {
            const prefixedField = `${targetTable.id}.${tf.field}`;
            if (!mergedFields.some((f) => f.field === prefixedField)) {
              mergedFields.push({
                ...tf,
                field: prefixedField,
                label: `${targetTable.name}: ${tf.label}`,
                formula: undefined
              });
            }
          }

          const fromKey = currentTableId === baseTableId ? rel.fromField : `${currentTableId}.${rel.fromField}`;
          const nextRows: Record<string, any>[] = [];
          for (const row of workingRows) {
            const fk = row[fromKey];
            const match = fk !== null && fk !== undefined ? lookup.get(String(fk)) : undefined;
            if (!match && rel.joinType === 'inner') {
              continue;
            }
            const merged: Record<string, any> = { ...row };
            for (const tf of targetTable.fields) {
              merged[`${targetTable.id}.${tf.field}`] = match ? match[tf.field] : null;
            }
            nextRows.push(merged);
          }
          workingRows = nextRows;
          joinedTables.add(targetTable.id);
          progress = true;
        }
      }
    }

    return {
      ...base,
      fields: mergedFields,
      rows: workingRows
    };
  }

  /**
   * Executes a `GpAnalyticsQuery` against a `GpAnalyticsCatalog`, automatically resolving any `joinIds`.
   */
  public static executeCatalogQuery(
    catalog: GpAnalyticsCatalog,
    query: GpAnalyticsQuery,
    extraFilters: GpAnalyticsFilter[] = []
  ): GpTabularQueryResult {
    const resolved = this.resolveJoinedTable(catalog, query.tableId, query.joinIds);
    if (!resolved) {
      return { tableId: query.tableId, columns: [], rows: [], totalRows: 0, summaryTotals: {} };
    }
    return this.executeQuery(resolved, query, extraFilters);
  }

  public static getAllowedAggregations(dataType: GpAnalyticsFieldDataType): GpAggregationType[] {
    return getAllowedAggregationsForType(dataType);
  }

  /**
   * Executes a declarative `GpAnalyticsQuery` (selectable fields, groupBy, type-aware aggregations,
   * filters, sorting, and limit) and returns a normalized tabular dataset (`GpTabularQueryResult`).
   */
  public static executeQuery(
    table: GpAnalyticsTable,
    query: GpAnalyticsQuery,
    extraFilters: GpAnalyticsFilter[] = []
  ): GpTabularQueryResult {
    const fieldMap = new Map<string, GpAnalyticsField>();
    for (const f of table.fields) {
      fieldMap.set(f.field, f);
    }

    const allFilters = [...(query.filters ?? []), ...extraFilters];
    const filteredRows = this.filterRows(table.rows, allFilters);

    const selected = query.selectedFields.length > 0
      ? query.selectedFields
      : table.fields.map((f) => ({ field: f.field, label: f.label, aggregation: 'none' as GpAggregationType }));

    const groupByFields = (query.groupBy ?? []).filter((g) => g.length > 0);
    const hasAggregation =
      groupByFields.length > 0 || selected.some((sf) => sf.aggregation && sf.aggregation !== 'none');

    const columns: GpTabularColumn[] = [];
    const seenCols = new Set<string>();

    // Ensure groupBy columns appear first when grouping
    for (const gf of groupByFields) {
      if (!seenCols.has(gf)) {
        seenCols.add(gf);
        const meta = fieldMap.get(gf);
        columns.push({
          field: gf,
          label: meta?.label ?? gf,
          dataType: meta?.dataType ?? 'string',
          aggregation: 'none'
        });
      }
    }

    for (const sf of selected) {
      if (seenCols.has(sf.field)) {
        continue;
      }
      seenCols.add(sf.field);
      const meta = fieldMap.get(sf.field);
      const dataType = meta?.dataType ?? 'string';
      const allowed = getAllowedAggregationsForType(dataType);
      const requestedAgg = sf.aggregation ?? (hasAggregation ? (meta?.defaultAggregation ?? 'count') : 'none');
      const effectiveAgg = allowed.includes(requestedAgg) ? requestedAgg : 'count';
      columns.push({
        field: sf.field,
        label: sf.label ?? meta?.label ?? sf.field,
        dataType,
        aggregation: hasAggregation ? (effectiveAgg === 'none' ? 'count' : effectiveAgg) : 'none'
      });
    }

    const evaluateRowField = (row: Record<string, any>, fieldName: string): unknown => {
      const meta = fieldMap.get(fieldName);
      if (meta?.formula) {
        return this.evaluateMeasureValue(row, { field: fieldName, formula: meta.formula });
      }
      return row[fieldName];
    };

    let outputRows: Record<string, any>[] = [];

    if (!hasAggregation) {
      outputRows = filteredRows.map((row) => {
        const out: Record<string, any> = {};
        for (const col of columns) {
          out[col.field] = evaluateRowField(row, col.field);
        }
        return out;
      });
    } else {
      const buckets = new Map<string, { keyValues: Record<string, any>; rows: Record<string, any>[] }>();
      for (const row of filteredRows) {
        const keyValues: Record<string, any> = {};
        const keyParts: string[] = [];
        for (const gf of groupByFields) {
          const val = evaluateRowField(row, gf);
          keyValues[gf] = val ?? '(Blank)';
          keyParts.push(String(val ?? '(Blank)'));
        }
        const compositeKey = groupByFields.length > 0 ? keyParts.join('||') : '__all__';
        let bucket = buckets.get(compositeKey);
        if (!bucket) {
          bucket = { keyValues, rows: [] };
          buckets.set(compositeKey, bucket);
        }
        bucket.rows.push(row);
      }

      for (const bucket of buckets.values()) {
        const out: Record<string, any> = { ...bucket.keyValues };
        for (const col of columns) {
          if (groupByFields.includes(col.field)) {
            continue;
          }
          const vals = bucket.rows.map((r) => evaluateRowField(r, col.field));
          const agg = col.aggregation && col.aggregation !== 'none' ? col.aggregation : 'count';
          if (col.dataType === 'date' && (agg === 'min' || agg === 'max')) {
            out[col.field] = this.aggregateDate(vals, agg);
          } else {
            out[col.field] = this.aggregate(vals, agg);
          }
        }
        outputRows.push(out);
      }
    }

    if (query.sort && query.sort.length > 0) {
      outputRows.sort((a, b) => {
        for (const s of query.sort!) {
          const av = a[s.field];
          const bv = b[s.field];
          const dir = s.direction === 'desc' ? -1 : 1;
          if (typeof av === 'number' && typeof bv === 'number') {
            if (av !== bv) {
              return (av - bv) * dir;
            }
          } else {
            const cmp = String(av ?? '').localeCompare(String(bv ?? ''));
            if (cmp !== 0) {
              return cmp * dir;
            }
          }
        }
        return 0;
      });
    }

    const totalRows = outputRows.length;
    if (query.limit && query.limit > 0 && outputRows.length > query.limit) {
      outputRows = outputRows.slice(0, query.limit);
    }

    const summaryTotals: Record<string, number> = {};
    for (const col of columns) {
      if (col.dataType === 'number' || col.dataType === 'currency' || col.dataType === 'percent') {
        const agg = col.aggregation && col.aggregation !== 'none' ? col.aggregation : 'sum';
        summaryTotals[col.field] = this.aggregate(
          outputRows.map((r) => r[col.field]),
          agg
        );
      }
    }

    return {
      tableId: table.id,
      columns,
      rows: outputRows,
      totalRows,
      summaryTotals
    };
  }

  private static aggregateDate(values: unknown[], type: 'min' | 'max'): string {
    let bestTs = type === 'min' ? Infinity : -Infinity;
    let bestRaw = '';
    for (const v of values) {
      if (v === null || v === undefined || v === '') {
        continue;
      }
      const ts = v instanceof Date ? v.getTime() : Date.parse(String(v));
      if (!Number.isFinite(ts)) {
        continue;
      }
      if ((type === 'min' && ts < bestTs) || (type === 'max' && ts > bestTs)) {
        bestTs = ts;
        bestRaw = v instanceof Date ? v.toISOString().slice(0, 10) : String(v);
      }
    }
    return bestRaw;
  }

  public static filterRows<T extends Record<string, any>>(rows: T[], filters: GpAnalyticsFilter[]): T[] {
    if (!filters || filters.length === 0) {
      return rows;
    }
    return rows.filter((row) =>
      filters.every((f) => {
        const val = row[f.field];
        switch (f.operator) {
          case 'eq':
            return String(val) === String(f.value);
          case 'neq':
            return String(val) !== String(f.value);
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

  public static evaluateMeasureValue(
    row: Record<string, any>,
    measure: Pick<GpAnalyticsMeasure, 'field' | 'formula'>
  ): unknown {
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
    if (values.length === 0 || type === 'none') {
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

  public static formatValue(
    val: unknown,
    format?: 'text' | 'string' | 'number' | 'currency' | 'percent' | 'date' | 'boolean'
  ): string {
    if (val === null || val === undefined) {
      return '';
    }
    if (format === 'boolean') {
      return val ? 'Yes' : 'No';
    }
    if (format === 'text' || format === 'string' || !format) {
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
    const body = pivot.rows.map((r) =>
      [r.key, ...pivot.columns.map((c) => r.cells[c] ?? 0), r.total].map(escapeCell).join(',')
    );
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

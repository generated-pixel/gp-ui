import { Injectable, signal } from '@angular/core';
import {
  GpAnalyticsDataAdapter,
  GpAnalyticsDataset,
  GpAnalyticsFilter,
  GpChartConfig,
  GpChartSeriesResult,
  GpPivotConfig,
  GpPivotResult,
  GpReportConfig,
  GpReportResult
} from '../models/analytics.models';
import { GpAnalyticsEngine } from '../engine/analytics-engine';

/**
 * Signal-driven semantic dataset registry, cross-filter bus, and query service
 * for `@generatedpixel/gp-analytics`.
 */
@Injectable({
  providedIn: 'root'
})
export class GpAnalyticsQueryService {
  private readonly _datasets = signal<Map<string, GpAnalyticsDataset>>(new Map());
  private readonly _activeFilters = signal<GpAnalyticsFilter[]>([]);
  private readonly _adapters = new Map<string, GpAnalyticsDataAdapter>();

  public readonly activeFilters = this._activeFilters.asReadonly();

  public registerDataset(dataset: GpAnalyticsDataset): void {
    this._datasets.update((map) => {
      const next = new Map(map);
      next.set(dataset.id, dataset);
      return next;
    });
  }

  public registerAdapter(datasetId: string, adapter: GpAnalyticsDataAdapter): void {
    this._adapters.set(datasetId, adapter);
  }

  public async refreshDataset(datasetId: string): Promise<void> {
    const adapter = this._adapters.get(datasetId);
    const existing = this.getDataset(datasetId);
    if (!adapter || !existing) {
      return;
    }
    const rows = await adapter.fetchRows(datasetId, this._activeFilters());
    this.registerDataset({ ...existing, rows });
  }

  public getDataset(id: string): GpAnalyticsDataset | undefined {
    return this._datasets().get(id);
  }

  public getDistinctValues(datasetId: string, field: string): string[] {
    const ds = this.getDataset(datasetId);
    if (!ds) {
      return [];
    }
    const seen = new Set<string>();
    for (const row of ds.rows) {
      if (row[field] !== null && row[field] !== undefined && row[field] !== '') {
        seen.add(String(row[field]));
      }
    }
    return Array.from(seen).sort();
  }

  public setFilters(filters: GpAnalyticsFilter[]): void {
    this._activeFilters.set([...filters]);
  }

  public addOrUpdateFilter(filter: GpAnalyticsFilter): void {
    this._activeFilters.update((list) => [...list.filter((f) => f.field !== filter.field), filter]);
  }

  public toggleCrossFilter(field: string, value: any): void {
    const existing = this._activeFilters().find((f) => f.field === field && f.operator === 'eq' && f.value === value);
    if (existing) {
      this.removeFilter(field);
    } else {
      this.addOrUpdateFilter({ field, operator: 'eq', value });
    }
  }

  public removeFilter(field: string): void {
    this._activeFilters.update((list) => list.filter((f) => f.field !== field));
  }

  public clearFilters(): void {
    this._activeFilters.set([]);
  }

  public queryPivot(datasetId: string, config: GpPivotConfig, extraFilters: GpAnalyticsFilter[] = []): GpPivotResult {
    const ds = this.getDataset(datasetId);
    const rows = ds ? ds.rows : [];
    return GpAnalyticsEngine.computePivot(rows, config, [...this._activeFilters(), ...extraFilters]);
  }

  public queryReport(datasetId: string, config: GpReportConfig, extraFilters: GpAnalyticsFilter[] = []): GpReportResult {
    const ds = this.getDataset(datasetId);
    const rows = ds ? ds.rows : [];
    return GpAnalyticsEngine.computeReport(rows, config, [...this._activeFilters(), ...extraFilters]);
  }

  public queryChart(datasetId: string, config: GpChartConfig, extraFilters: GpAnalyticsFilter[] = []): GpChartSeriesResult {
    const ds = this.getDataset(datasetId);
    const rows = ds ? ds.rows : [];
    return GpAnalyticsEngine.computeChartSeries(rows, config, [...this._activeFilters(), ...extraFilters]);
  }
}

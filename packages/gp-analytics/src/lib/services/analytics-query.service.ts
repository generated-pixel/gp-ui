import { Injectable, signal } from '@angular/core';
import { GpAnalyticsDataset, GpAnalyticsFilter, GpPivotConfig, GpPivotResult } from '../models/analytics.models';
import { GpAnalyticsEngine } from '../engine/analytics-engine';

/**
 * Signal-driven semantic dataset registry and cross-filter query service for `@generatedpixel/gp-analytics`.
 */
@Injectable({
  providedIn: 'root'
})
export class GpAnalyticsQueryService {
  private readonly _datasets = signal<Map<string, GpAnalyticsDataset>>(new Map());
  private readonly _activeFilters = signal<GpAnalyticsFilter[]>([]);

  public readonly activeFilters = this._activeFilters.asReadonly();

  public registerDataset(dataset: GpAnalyticsDataset): void {
    this._datasets.update((map) => {
      const next = new Map(map);
      next.set(dataset.id, dataset);
      return next;
    });
  }

  public getDataset(id: string): GpAnalyticsDataset | undefined {
    return this._datasets().get(id);
  }

  public setFilters(filters: GpAnalyticsFilter[]): void {
    this._activeFilters.set([...filters]);
  }

  public addOrUpdateFilter(filter: GpAnalyticsFilter): void {
    this._activeFilters.update((list) => [...list.filter((f) => f.field !== filter.field), filter]);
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
}

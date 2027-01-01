import { Injectable, signal } from '@angular/core';
import { GpGridItem } from '../models/grid-item.model';

export interface GpGridWidgetCatalogItem {
  type: string;
  label: string;
  description?: string;
  icon?: string;
  category?: string;
  defaultW: number;
  defaultH: number;
  minW?: number;
  minH?: number;
  createItem: (id: string) => Partial<GpGridItem>;
}

/**
 * Shared widget catalog registry enabling drag-from-palette and dynamic widget insertion across GpGrid instances.
 */
@Injectable({
  providedIn: 'root'
})
export class GpGridWidgetCatalogService {
  private readonly _entries = signal<GpGridWidgetCatalogItem[]>([]);
  public readonly entries = this._entries.asReadonly();

  public register(entry: GpGridWidgetCatalogItem): void {
    this._entries.update((list) => [...list.filter((e) => e.type !== entry.type), entry]);
  }

  public registerAll(entries: GpGridWidgetCatalogItem[]): void {
    for (const entry of entries) {
      this.register(entry);
    }
  }

  public unregister(type: string): void {
    this._entries.update((list) => list.filter((e) => e.type !== type));
  }

  public get(type: string): GpGridWidgetCatalogItem | undefined {
    return this._entries().find((e) => e.type === type);
  }
}

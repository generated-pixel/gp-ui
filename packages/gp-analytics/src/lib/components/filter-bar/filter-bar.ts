import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, output, computed } from '@angular/core';
import { GpAnalyticsDimension, GpAnalyticsFilter } from '../../models/analytics.models';

/**
 * Synchronized BI Filter Ribbon displaying interactive dimension pills,
 * active filter count, and a one-click Reset Filters button.
 */
@Component({
  selector: 'gp-filter-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="gp-filter-bar" role="region" aria-label="Analytics filters">
      @for (dim of dimensions(); track dim.field) {
        <div class="gp-filter-bar__group" role="group" [attr.aria-label]="dim.label + ' filter'">
          <span class="gp-filter-bar__label">{{ dim.label }}:</span>
          <button
            type="button"
            class="gp-filter-bar__pill"
            [class.gp-filter-bar__pill--active]="!isFieldFiltered(dim.field)"
            [attr.aria-pressed]="!isFieldFiltered(dim.field)"
            (click)="clearField(dim.field)"
          >
            All
          </button>
          @for (val of distinctValues()[dim.field] || []; track val) {
            <button
              type="button"
              class="gp-filter-bar__pill"
              [class.gp-filter-bar__pill--active]="isValueActive(dim.field, val)"
              [attr.aria-pressed]="isValueActive(dim.field, val)"
              (click)="toggleValue(dim.field, val)"
            >
              {{ val }}
            </button>
          }
        </div>
      }

      @if (filters().length > 0) {
        <button type="button" class="gp-filter-bar__reset" (click)="resetAll()">
          Clear Filters ({{ filters().length }})
        </button>
      }
    </div>
  `,
  styles: `
    @layer gp.components {
      .gp-filter-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.75rem 1.25rem;
        padding: 0.75rem 1rem;
        border: 1px solid var(--gp-color-border, #e2e8f0);
        border-radius: var(--gp-radius-lg, 10px);
        background: var(--gp-color-surface, #ffffff);
      }
      .gp-filter-bar__group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.35rem;
      }
      .gp-filter-bar__label {
        font-size: 0.8rem;
        font-weight: 700;
        color: var(--gp-color-text-secondary, #475569);
      }
      .gp-filter-bar__pill {
        padding: 0.28rem 0.65rem;
        border-radius: 9999px;
        border: 1px solid var(--gp-color-border, #cbd5e1);
        background: var(--gp-color-surface-raised, #f8fafc);
        color: var(--gp-color-text, #1e293b);
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;

        &--active {
          background: var(--gp-color-primary, #4f46e5);
          color: var(--gp-color-primary-text, #ffffff);
          border-color: var(--gp-color-primary, #4f46e5);
        }

        &:focus-visible {
          outline: 2px solid var(--gp-color-primary, #4f46e5);
          outline-offset: 2px;
        }
      }
      .gp-filter-bar__reset {
        margin-left: auto;
        padding: 0.3rem 0.7rem;
        border-radius: var(--gp-radius-sm, 6px);
        border: 1px solid var(--gp-color-danger, #dc2626);
        background: transparent;
        color: var(--gp-color-danger, #dc2626);
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
      }
    }
  `
})
export class GpFilterBar {
  public dimensions = input<GpAnalyticsDimension[]>([]);
  public rows = input<Record<string, any>[]>([]);
  public filters = input<GpAnalyticsFilter[]>([]);

  public filtersChange = output<GpAnalyticsFilter[]>();

  protected distinctValues = computed<Record<string, string[]>>(() => {
    const map: Record<string, string[]> = {};
    for (const dim of this.dimensions()) {
      const seen = new Set<string>();
      for (const row of this.rows()) {
        if (row[dim.field] !== null && row[dim.field] !== undefined && row[dim.field] !== '') {
          seen.add(String(row[dim.field]));
        }
      }
      map[dim.field] = Array.from(seen).sort();
    }
    return map;
  });

  protected isFieldFiltered(field: string): boolean {
    return this.filters().some((f) => f.field === field);
  }

  protected isValueActive(field: string, value: string): boolean {
    return this.filters().some((f) => f.field === field && f.operator === 'eq' && String(f.value) === value);
  }

  protected toggleValue(field: string, value: string): void {
    const next = this.isValueActive(field, value)
      ? this.filters().filter((f) => f.field !== field)
      : [...this.filters().filter((f) => f.field !== field), { field, operator: 'eq' as const, value }];
    this.filtersChange.emit(next);
  }

  protected clearField(field: string): void {
    this.filtersChange.emit(this.filters().filter((f) => f.field !== field));
  }

  protected resetAll(): void {
    this.filtersChange.emit([]);
  }
}

import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, output, computed } from '@angular/core';
import { GpButton } from '@generatedpixel/gp-ui';
import { GpAnalyticsDimension, GpAnalyticsFilter } from '../../models/analytics.models';

/**
 * Synchronized BI Filter Ribbon displaying interactive dimension pills,
 * active filter count, and a one-click Reset Filters button.
 */
@Component({
  selector: 'gp-filter-bar',
  imports: [GpButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="gp-filter-bar" role="region" aria-label="Analytics filters">
      @for (dim of dimensions(); track dim.field) {
        <div class="gp-filter-bar__group" role="group" [attr.aria-label]="dim.label + ' filter'">
          <span class="gp-filter-bar__label">{{ dim.label }}:</span>
          <gp-button
            label="All"
            size="sm"
            [rounded]="true"
            [severity]="!isFieldFiltered(dim.field) ? 'primary' : 'secondary'"
            [variant]="!isFieldFiltered(dim.field) ? 'filled' : 'outlined'"
            (onClickEvent)="clearField(dim.field)"
          />
          @for (val of distinctValues()[dim.field] || []; track val) {
            <gp-button
              [label]="val"
              size="sm"
              [rounded]="true"
              [severity]="isValueActive(dim.field, val) ? 'primary' : 'secondary'"
              [variant]="isValueActive(dim.field, val) ? 'filled' : 'outlined'"
              (onClickEvent)="toggleValue(dim.field, val)"
            />
          }
        </div>
      }

      @if (filters().length > 0) {
        <gp-button
          class="gp-filter-bar__reset"
          [label]="'Clear Filters (' + filters().length + ')'"
          icon="times"
          size="sm"
          severity="danger"
          variant="outlined"
          (onClickEvent)="resetAll()"
        />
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
      .gp-filter-bar__reset {
        margin-left: auto;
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

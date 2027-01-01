import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, computed } from '@angular/core';
import { GpAnalyticsFilter, GpPivotConfig, GpPivotResult } from '../../models/analytics.models';
import { GpAnalyticsEngine } from '../../engine/analytics-engine';

@Component({
  selector: 'gp-pivot-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="gp-pivot-grid" role="region" [attr.aria-label]="title() || 'Pivot Grid'">
      @if (title()) {
        <div class="gp-pivot-grid__header">{{ title() }}</div>
      }
      <div class="gp-pivot-grid__scroll">
        <table class="gp-pivot-grid__table">
          <thead>
            <tr>
              <th>{{ config().rowField }}</th>
              @for (col of pivot().columns; track col) {
                <th>{{ col }}</th>
              }
              <th class="gp-pivot-grid__total-col">Total</th>
            </tr>
          </thead>
          <tbody>
            @for (row of pivot().rows; track row.key) {
              <tr>
                <td class="gp-pivot-grid__row-key">{{ row.key }}</td>
                @for (col of pivot().columns; track col) {
                  <td>{{ formatValue(row.cells[col]) }}</td>
                }
                <td class="gp-pivot-grid__total-col">{{ formatValue(row.total) }}</td>
              </tr>
            }
          </tbody>
          <tfoot>
            <tr>
              <th>Grand Total</th>
              @for (col of pivot().columns; track col) {
                <th>{{ formatValue(pivot().columnTotals[col]) }}</th>
              }
              <th class="gp-pivot-grid__total-col">{{ formatValue(pivot().grandTotal) }}</th>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `,
  styles: `
    @layer gp.components {
      .gp-pivot-grid {
        border: 1px solid var(--gp-color-border, #e2e8f0);
        border-radius: var(--gp-radius-lg, 10px);
        background: var(--gp-color-surface, #ffffff);
        overflow: hidden;
      }
      .gp-pivot-grid__header {
        padding: 0.75rem 1rem;
        font-weight: 600;
        border-bottom: 1px solid var(--gp-color-border, #e2e8f0);
      }
      .gp-pivot-grid__scroll {
        overflow-x: auto;
      }
      .gp-pivot-grid__table {
        width: 100%;
        border-collapse: collapse;
        font-size: var(--gp-text-sm, 0.875rem);
      }
      .gp-pivot-grid__table th,
      .gp-pivot-grid__table td {
        padding: 0.5rem 0.75rem;
        text-align: right;
        border-bottom: 1px solid var(--gp-color-divider, #e2e8f0);
      }
      .gp-pivot-grid__table th:first-child,
      .gp-pivot-grid__row-key {
        text-align: left;
        font-weight: 600;
      }
      .gp-pivot-grid__total-col {
        font-weight: 700;
        background: var(--gp-color-surface-raised, #f8fafc);
      }
    }
  `
})
export class GpPivotGrid {
  public title = input<string>('');
  public rows = input<Record<string, any>[]>([]);
  public config = input.required<GpPivotConfig>();
  public filters = input<GpAnalyticsFilter[]>([]);

  public pivot = computed<GpPivotResult>(() =>
    GpAnalyticsEngine.computePivot(this.rows(), this.config(), this.filters())
  );

  public formatValue(val: number | undefined): string {
    const num = val ?? 0;
    const fmt = this.config().measure.format;
    if (fmt === 'currency') {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(
        num
      );
    }
    if (fmt === 'percent') {
      return `${(num * 100).toFixed(1)}%`;
    }
    return Number.isInteger(num) ? String(num) : num.toFixed(2);
  }
}

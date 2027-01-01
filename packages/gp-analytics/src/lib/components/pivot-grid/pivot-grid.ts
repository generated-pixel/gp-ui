import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, output, computed, signal } from '@angular/core';
import { GpAnalyticsFilter, GpPivotConfig, GpPivotResult } from '../../models/analytics.models';
import { GpAnalyticsEngine } from '../../engine/analytics-engine';

@Component({
  selector: 'gp-pivot-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div
      class="gp-pivot-grid"
      [class.gp-pivot-grid--embedded]="embedded()"
      role="region"
      [attr.aria-label]="title() || 'Pivot Grid'"
    >
      @if ((!embedded() && title()) || exportable()) {
        <div class="gp-pivot-grid__header">
          <span class="gp-pivot-grid__title">{{ embedded() ? '' : title() }}</span>
          <div class="gp-pivot-grid__actions">
            <button
              type="button"
              class="gp-pivot-grid__btn"
              (click)="toggleSort()"
              [attr.aria-label]="'Sort by total ' + (sortDir() === 'desc' ? 'ascending' : 'descending')"
            >
              Sort: {{ sortByTotal() ? (sortDir() === 'desc' ? 'Total ↓' : 'Total ↑') : 'Name' }}
            </button>
            @if (exportable()) {
              <button type="button" class="gp-pivot-grid__btn" (click)="exportCsv()" aria-label="Export pivot CSV">
                Export CSV
              </button>
            }
          </div>
        </div>
      }
      <div class="gp-pivot-grid__scroll">
        <table class="gp-pivot-grid__table">
          <thead>
            <tr>
              <th scope="col">{{ config().rowField }}</th>
              @for (col of pivot().columns; track col) {
                <th scope="col">{{ col }}</th>
              }
              <th scope="col" class="gp-pivot-grid__total-col">Total</th>
            </tr>
          </thead>
          <tbody>
            @for (row of pivot().rows; track row.key) {
              <tr
                class="gp-pivot-grid__row"
                [class.gp-pivot-grid__row--interactive]="interactive()"
                [attr.tabindex]="interactive() ? 0 : null"
                (click)="onRowSelect(row.key)"
                (keydown.enter)="onRowSelect(row.key)"
                (keydown.space)="onRowSpace($event, row.key)"
              >
                <th scope="row" class="gp-pivot-grid__row-key">{{ row.key }}</th>
                @for (col of pivot().columns; track col) {
                  <td>{{ formatValue(row.cells[col]) }}</td>
                }
                <td class="gp-pivot-grid__total-col">{{ formatValue(row.total) }}</td>
              </tr>
            }
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Grand Total</th>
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
      gp-pivot-grid {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        width: 100%;
        height: 100%;
        min-height: 0;
      }
      .gp-pivot-grid {
        border: 1px solid var(--gp-color-border, #e2e8f0);
        border-radius: var(--gp-radius-lg, 10px);
        background: var(--gp-color-surface, #ffffff);
        overflow: hidden;
        flex: 1 1 auto;
        height: 100%;
        display: flex;
        flex-direction: column;
        min-height: 0;
      }
      .gp-pivot-grid--embedded {
        border: none;
        border-radius: 0;
        background: transparent;
      }
      .gp-pivot-grid--embedded .gp-pivot-grid__header {
        padding: 0 0 0.45rem;
      }
      .gp-pivot-grid__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.75rem 1rem;
        border-bottom: 1px solid var(--gp-color-border, #e2e8f0);
      }
      .gp-pivot-grid__title {
        font-weight: 600;
      }
      .gp-pivot-grid__actions {
        display: flex;
        gap: 0.4rem;
      }
      .gp-pivot-grid__btn {
        padding: 0.3rem 0.6rem;
        font-size: 0.78rem;
        font-weight: 600;
        border-radius: var(--gp-radius-sm, 6px);
        border: 1px solid var(--gp-color-border, #cbd5e1);
        background: var(--gp-color-surface-raised, #f8fafc);
        color: var(--gp-color-text, #1e293b);
        cursor: pointer;

        &:focus-visible {
          outline: 2px solid var(--gp-color-primary, #4f46e5);
          outline-offset: 2px;
        }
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
      .gp-pivot-grid__row--interactive {
        cursor: pointer;

        &:hover {
          background: var(--gp-color-surface-hover, rgba(79, 70, 229, 0.06));
        }

        &:focus-visible {
          outline: 2px solid var(--gp-color-primary, #4f46e5);
          outline-offset: -2px;
        }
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
  public exportable = input<boolean>(true);
  public interactive = input<boolean>(true);
  public embedded = input<boolean>(false);

  public rowSelected = output<{ field: string; value: string }>();
  public csvExported = output<string>();

  protected sortByTotal = signal<boolean>(false);
  protected sortDir = signal<'asc' | 'desc'>('desc');

  public pivot = computed<GpPivotResult>(() => {
    const base = this.config();
    const effectiveConfig: GpPivotConfig = this.sortByTotal()
      ? { ...base, sortBy: 'total', sortDirection: this.sortDir() }
      : base;
    return GpAnalyticsEngine.computePivot(this.rows(), effectiveConfig, this.filters());
  });

  public formatValue(val: number | undefined): string {
    return GpAnalyticsEngine.formatValue(val ?? 0, this.config().measure.format);
  }

  protected toggleSort(): void {
    if (!this.sortByTotal()) {
      this.sortByTotal.set(true);
      this.sortDir.set('desc');
    } else if (this.sortDir() === 'desc') {
      this.sortDir.set('asc');
    } else {
      this.sortByTotal.set(false);
    }
  }

  protected onRowSelect(key: string): void {
    if (!this.interactive()) {
      return;
    }
    this.rowSelected.emit({ field: this.config().rowField, value: key });
  }

  protected onRowSpace(event: Event, key: string): void {
    if (!this.interactive()) {
      return;
    }
    event.preventDefault();
    this.rowSelected.emit({ field: this.config().rowField, value: key });
  }

  public exportCsv(): string {
    const csv = GpAnalyticsEngine.exportPivotToCsv(this.pivot());
    this.csvExported.emit(csv);
    if (typeof document !== 'undefined' && typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(this.title() || 'pivot-grid').toLowerCase().replace(/\s+/g, '-')}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
    return csv;
  }
}

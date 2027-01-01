import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, output, computed, signal } from '@angular/core';
import { GpAnalyticsFilter, GpReportConfig, GpReportResult } from '../../models/analytics.models';
import { GpAnalyticsEngine } from '../../engine/analytics-engine';

/**
 * Banded enterprise tabular report viewer with grouping, group subtotals,
 * grand totals, calculated columns, live search, and CSV export.
 */
@Component({
  selector: 'gp-tabular-report',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div
      class="gp-tabular-report"
      [class.gp-tabular-report--embedded]="embedded()"
      role="region"
      [attr.aria-label]="title() || 'Tabular Report'"
    >
      <div class="gp-tabular-report__header">
        <div>
          @if (title() && !embedded()) {
            <div class="gp-tabular-report__title">{{ title() }}</div>
          }
          <span class="gp-tabular-report__meta">{{ report().totalRows }} records</span>
        </div>
        <div class="gp-tabular-report__actions">
          @if (searchable()) {
            <input
              type="search"
              class="gp-tabular-report__search"
              placeholder="Search report..."
              aria-label="Search report"
              [value]="searchQuery()"
              (input)="searchQuery.set($any($event.target).value)"
            />
          }
          @if (exportable()) {
            <button type="button" class="gp-tabular-report__btn" (click)="exportCsv()" aria-label="Export report CSV">
              Export CSV
            </button>
          }
        </div>
      </div>

      <div class="gp-tabular-report__scroll">
        <table class="gp-tabular-report__table">
          <thead>
            <tr>
              @for (col of config().columns; track col.field) {
                <th
                  scope="col"
                  [class.gp-tabular-report__num]="col.align === 'right' || col.format === 'currency' || col.format === 'number' || col.format === 'percent'"
                >
                  {{ col.header }}
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (group of report().groups; track group.key) {
              @if (group.key) {
                <tr class="gp-tabular-report__group-header">
                  <td [attr.colspan]="config().columns.length">{{ config().groupBy }}: {{ group.key }} ({{ group.rows.length }})</td>
                </tr>
              }
              @for (row of group.rows; track $index) {
                <tr>
                  @for (col of config().columns; track col.field) {
                    <td
                      [class.gp-tabular-report__num]="col.align === 'right' || col.format === 'currency' || col.format === 'number' || col.format === 'percent'"
                    >
                      {{ format(row[col.field], col.format) }}
                    </td>
                  }
                </tr>
              }
              @if (group.key && hasAnyAggregation()) {
                <tr class="gp-tabular-report__subtotal">
                  @for (col of config().columns; track col.field; let first = $first) {
                    <td
                      [class.gp-tabular-report__num]="col.align === 'right' || col.format === 'currency' || col.format === 'number' || col.format === 'percent'"
                    >
                      @if (first) {
                        Subtotal ({{ group.key }})
                      } @else if (col.aggregation) {
                        {{ format(group.subtotals[col.field], col.format) }}
                      }
                    </td>
                  }
                </tr>
              }
            }
          </tbody>
          @if (hasAnyAggregation()) {
            <tfoot>
              <tr class="gp-tabular-report__grand-total">
                @for (col of config().columns; track col.field; let first = $first) {
                  <th
                    [attr.scope]="first ? 'row' : null"
                    [class.gp-tabular-report__num]="col.align === 'right' || col.format === 'currency' || col.format === 'number' || col.format === 'percent'"
                  >
                    @if (first) {
                      Grand Total
                    } @else if (col.aggregation) {
                      {{ format(report().grandTotals[col.field], col.format) }}
                    }
                  </th>
                }
              </tr>
            </tfoot>
          }
        </table>
      </div>
    </div>
  `,
  styles: `
    @layer gp.components {
      gp-tabular-report {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        width: 100%;
        height: 100%;
        min-height: 0;
      }
      .gp-tabular-report {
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
      .gp-tabular-report--embedded {
        border: none;
        border-radius: 0;
        background: transparent;
      }
      .gp-tabular-report--embedded .gp-tabular-report__header {
        padding: 0 0 0.5rem;
      }
      .gp-tabular-report__header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.75rem 1rem;
        border-bottom: 1px solid var(--gp-color-border, #e2e8f0);
      }
      .gp-tabular-report__title {
        font-weight: 700;
      }
      .gp-tabular-report__meta {
        font-size: 0.78rem;
        color: var(--gp-color-text-muted, #526071);
      }
      .gp-tabular-report__actions {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      .gp-tabular-report__search {
        padding: 0.35rem 0.65rem;
        border-radius: var(--gp-radius-sm, 6px);
        border: 1px solid var(--gp-input-border, #64748b);
        background: var(--gp-color-surface, #ffffff);
        color: var(--gp-color-text, #1e293b);
        font-size: 0.82rem;
      }
      .gp-tabular-report__btn {
        padding: 0.35rem 0.7rem;
        font-size: 0.8rem;
        font-weight: 600;
        border-radius: var(--gp-radius-sm, 6px);
        border: 1px solid var(--gp-color-border, #cbd5e1);
        background: var(--gp-color-surface-raised, #f8fafc);
        color: var(--gp-color-text, #1e293b);
        cursor: pointer;
      }
      .gp-tabular-report__scroll {
        overflow-x: auto;
      }
      .gp-tabular-report__table {
        width: 100%;
        border-collapse: collapse;
        font-size: var(--gp-text-sm, 0.875rem);
      }
      .gp-tabular-report__table th,
      .gp-tabular-report__table td {
        padding: 0.55rem 0.75rem;
        text-align: left;
        border-bottom: 1px solid var(--gp-color-divider, #e2e8f0);
      }
      .gp-tabular-report__num {
        text-align: right !important;
        font-variant-numeric: tabular-nums;
      }
      .gp-tabular-report__group-header td {
        background: var(--gp-color-surface-raised, #f1f5f9);
        font-weight: 700;
        font-size: 0.8rem;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .gp-tabular-report__subtotal td {
        font-weight: 600;
        background: color-mix(in oklch, var(--gp-color-primary, #4f46e5) 6%, transparent);
      }
      .gp-tabular-report__grand-total th {
        font-weight: 700;
        background: var(--gp-color-surface-raised, #f1f5f9);
      }
    }
  `
})
export class GpTabularReport {
  public title = input<string>('');
  public rows = input<Record<string, any>[]>([]);
  public config = input.required<GpReportConfig>();
  public filters = input<GpAnalyticsFilter[]>([]);
  public searchable = input<boolean>(true);
  public exportable = input<boolean>(true);
  public embedded = input<boolean>(false);

  public csvExported = output<string>();

  protected searchQuery = signal<string>('');

  protected hasAnyAggregation = computed(() => this.config().columns.some((c) => !!c.aggregation));

  public report = computed<GpReportResult>(() =>
    GpAnalyticsEngine.computeReport(
      this.rows(),
      { ...this.config(), searchQuery: this.searchQuery() || this.config().searchQuery },
      this.filters()
    )
  );

  protected format(val: unknown, fmt?: 'text' | 'number' | 'currency' | 'percent' | 'date'): string {
    return GpAnalyticsEngine.formatValue(val, fmt);
  }

  public exportCsv(): string {
    const flatRows = this.report().groups.flatMap((g) => g.rows);
    const csv = GpAnalyticsEngine.exportRowsToCsv(flatRows, this.config().columns);
    this.csvExported.emit(csv);
    return csv;
  }
}

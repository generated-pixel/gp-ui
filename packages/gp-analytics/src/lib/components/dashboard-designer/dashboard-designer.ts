import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, model, output, signal } from '@angular/core';
import {
  GpAnalyticsDataset,
  GpAnalyticsFilter,
  GpDashboardWidgetConfig
} from '../../models/analytics.models';
import { GpFilterBar } from '../filter-bar/filter-bar';
import { GpAnalyticalChart } from '../analytical-chart/analytical-chart';
import { GpPivotGrid } from '../pivot-grid/pivot-grid';
import { GpTabularReport } from '../tabular-report/tabular-report';

/**
 * Interactive BI Dashboard Designer uniting `<gp-filter-bar>`, `<gp-analytical-chart>`,
 * `<gp-pivot-grid>`, and `<gp-tabular-report>` with cross-filtering and JSON export.
 */
@Component({
  selector: 'gp-dashboard-designer',
  imports: [GpFilterBar, GpAnalyticalChart, GpPivotGrid, GpTabularReport],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="gp-dashboard-designer" role="region" [attr.aria-label]="title() || 'BI Dashboard Designer'">
      <div class="gp-dashboard-designer__toolbar">
        <div>
          <h3 class="gp-dashboard-designer__title">{{ title() || dataset().name }}</h3>
          <span class="gp-dashboard-designer__subtitle">
            {{ widgets().length }} widgets • Cross-filtering {{ crossFilterEnabled() ? 'ON' : 'OFF' }}
          </span>
        </div>
        <div class="gp-dashboard-designer__controls">
          <button
            type="button"
            class="gp-dashboard-designer__btn"
            [attr.aria-pressed]="crossFilterEnabled()"
            (click)="crossFilterEnabled.update(v => !v)"
          >
            Cross-Filter: {{ crossFilterEnabled() ? 'On' : 'Off' }}
          </button>
          <button type="button" class="gp-dashboard-designer__btn" (click)="exportConfig()">
            Export JSON
          </button>
        </div>
      </div>

      @if (dataset().dimensions.length > 0) {
        <gp-filter-bar
          [dimensions]="dataset().dimensions"
          [rows]="dataset().rows"
          [filters]="filters()"
          (filtersChange)="filters.set($event)"
        />
      }

      <div class="gp-dashboard-designer__grid">
        @for (w of widgets(); track w.id) {
          <div class="gp-dashboard-designer__cell" [class.gp-dashboard-designer__cell--wide]="w.colSpan === 2">
            @if ((w.kind === 'chart' || w.kind === 'kpi') && w.chartConfig) {
              <gp-analytical-chart
                [title]="w.title"
                [rows]="dataset().rows"
                [config]="w.chartConfig"
                [filters]="filters()"
                (pointSelected)="onCrossFilter($event.field, $event.value)"
              />
            } @else if (w.kind === 'pivot' && w.pivotConfig) {
              <gp-pivot-grid
                [title]="w.title"
                [rows]="dataset().rows"
                [config]="w.pivotConfig"
                [filters]="filters()"
                (rowSelected)="onCrossFilter($event.field, $event.value)"
              />
            } @else if (w.kind === 'report' && w.reportConfig) {
              <gp-tabular-report
                [title]="w.title"
                [rows]="dataset().rows"
                [config]="w.reportConfig"
                [filters]="filters()"
              />
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    @layer gp.components {
      .gp-dashboard-designer {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }
      .gp-dashboard-designer__toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }
      .gp-dashboard-designer__title {
        margin: 0;
        font-size: 1.15rem;
      }
      .gp-dashboard-designer__subtitle {
        font-size: 0.8rem;
        color: var(--gp-color-text-muted, #526071);
      }
      .gp-dashboard-designer__controls {
        display: flex;
        gap: 0.5rem;
      }
      .gp-dashboard-designer__btn {
        padding: 0.4rem 0.75rem;
        border-radius: var(--gp-radius-sm, 6px);
        border: 1px solid var(--gp-color-border, #cbd5e1);
        background: var(--gp-color-surface, #ffffff);
        color: var(--gp-color-text, #1e293b);
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
      }
      .gp-dashboard-designer__grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
      }
      .gp-dashboard-designer__cell--wide {
        grid-column: 1 / -1;
      }
      @media (max-width: 900px) {
        .gp-dashboard-designer__grid {
          grid-template-columns: 1fr;
        }
      }
    }
  `
})
export class GpDashboardDesigner {
  public title = input<string>('');
  public dataset = input.required<GpAnalyticsDataset>();
  public widgets = model<GpDashboardWidgetConfig[]>([]);
  public filters = model<GpAnalyticsFilter[]>([]);

  public configExported = output<string>();

  protected crossFilterEnabled = signal<boolean>(true);

  protected onCrossFilter(field: string, value: string): void {
    if (!this.crossFilterEnabled()) {
      return;
    }
    const current = this.filters();
    const exists = current.some((f) => f.field === field && f.operator === 'eq' && String(f.value) === value);
    if (exists) {
      this.filters.set(current.filter((f) => f.field !== field));
    } else {
      this.filters.set([...current.filter((f) => f.field !== field), { field, operator: 'eq', value }]);
    }
  }

  public exportConfig(): string {
    const json = JSON.stringify(
      {
        version: '1.4.0',
        datasetId: this.dataset().id,
        widgets: this.widgets(),
        filters: this.filters()
      },
      null,
      2
    );
    this.configExported.emit(json);
    return json;
  }
}

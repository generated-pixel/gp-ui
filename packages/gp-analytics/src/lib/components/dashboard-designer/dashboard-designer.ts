import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, model, output, signal, computed } from '@angular/core';
import {
  GpAnalyticsCatalog,
  GpAnalyticsDataset,
  GpAnalyticsDimension,
  GpAnalyticsFilter,
  GpAnalyticsWidgetDefinition,
  GpDashboardWidgetConfig
} from '../../models/analytics.models';
import { GpAnalyticsEngine } from '../../engine/analytics-engine';
import { GpFilterBar } from '../filter-bar/filter-bar';
import { GpAnalyticalChart } from '../analytical-chart/analytical-chart';
import { GpPivotGrid } from '../pivot-grid/pivot-grid';
import { GpTabularReport } from '../tabular-report/tabular-report';
import { GpAnalyticsWidget } from '../analytics-widget/analytics-widget';

/**
 * Interactive & Self-Service BI Dashboard (`<gp-dashboard-designer>`).
 * Supports both:
 * - Catalog-driven dashboards (`[catalog]` + `[(widgetDefinitions)]`) with a self-service Design Mode
 *   (reorder, toggle 1-col / 2-col width, remove widgets, cross-filter, and export JSON).
 * - Legacy single-dataset dashboards (`[dataset]` + `[(widgets)]`).
 */
@Component({
  selector: 'gp-dashboard-designer',
  imports: [GpFilterBar, GpAnalyticalChart, GpPivotGrid, GpTabularReport, GpAnalyticsWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="gp-dashboard-designer" role="region" [attr.aria-label]="title() || 'BI Dashboard'">
      <div class="gp-dashboard-designer__toolbar">
        <div>
          <h3 class="gp-dashboard-designer__title">{{ title() || catalog()?.name || dataset()?.name || 'BI Dashboard' }}</h3>
          <span class="gp-dashboard-designer__subtitle">
            {{ totalWidgetCount() }} widgets • Cross-filtering {{ crossFilterEnabled() ? 'ON' : 'OFF' }}
            @if (designMode()) {
              • Design Mode
            }
          </span>
        </div>
        <div class="gp-dashboard-designer__controls">
          @if (allowDesignMode()) {
            <button
              type="button"
              class="gp-dashboard-designer__btn"
              [class.gp-dashboard-designer__btn--active]="designMode()"
              [attr.aria-pressed]="designMode()"
              (click)="designMode.update(v => !v)"
            >
              {{ designMode() ? 'Done Designing' : 'Design Dashboard' }}
            </button>
          }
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

      @if (filterDimensions().length > 0) {
        <gp-filter-bar
          [dimensions]="filterDimensions()"
          [rows]="filterRows()"
          [filters]="filters()"
          (filtersChange)="filters.set($event)"
        />
      }

      <!-- Catalog-driven Self-Service Widgets -->
      @if (catalog() && widgetDefinitions().length > 0) {
        <div class="gp-dashboard-designer__grid">
          @for (w of widgetDefinitions(); track w.id; let idx = $index) {
            <div
              class="gp-dashboard-designer__cell"
              [class.gp-dashboard-designer__cell--wide]="w.colSpan === 2"
              [class.gp-dashboard-designer__cell--design]="designMode()"
            >
              @if (designMode()) {
                <div class="gp-dashboard-designer__widget-bar">
                  <span class="gp-dashboard-designer__widget-tag">{{ w.kind.toUpperCase() }}</span>
                  <div class="gp-dashboard-designer__widget-actions">
                    <button
                      type="button"
                      class="gp-dashboard-designer__mini-btn"
                      [disabled]="idx === 0"
                      aria-label="Move widget left or up"
                      (click)="moveWidget(idx, -1)"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      class="gp-dashboard-designer__mini-btn"
                      [disabled]="idx === widgetDefinitions().length - 1"
                      aria-label="Move widget right or down"
                      (click)="moveWidget(idx, 1)"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      class="gp-dashboard-designer__mini-btn"
                      (click)="toggleSpan(w.id)"
                    >
                      {{ w.colSpan === 2 ? 'Half Width' : 'Full Width' }}
                    </button>
                    <button
                      type="button"
                      class="gp-dashboard-designer__mini-btn gp-dashboard-designer__mini-btn--danger"
                      aria-label="Remove widget"
                      (click)="removeWidget(w.id)"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              }
              <gp-analytics-widget
                [widget]="w"
                [catalog]="catalog()"
                [filters]="filters()"
                (crossFilter)="onCrossFilter($event.field, $event.value)"
              />
            </div>
          }
        </div>
      } @else if (dataset(); as ds) {
        <!-- Legacy Single-Dataset Widgets -->
        <div class="gp-dashboard-designer__grid">
          @for (w of widgets(); track w.id) {
            <div class="gp-dashboard-designer__cell" [class.gp-dashboard-designer__cell--wide]="w.colSpan === 2">
              @if ((w.kind === 'chart' || w.kind === 'kpi') && w.chartConfig) {
                <gp-analytical-chart
                  [title]="w.title"
                  [rows]="ds.rows"
                  [config]="w.chartConfig"
                  [filters]="filters()"
                  (pointSelected)="onCrossFilter($event.field, $event.value)"
                />
              } @else if (w.kind === 'pivot' && w.pivotConfig) {
                <gp-pivot-grid
                  [title]="w.title"
                  [rows]="ds.rows"
                  [config]="w.pivotConfig"
                  [filters]="filters()"
                  (rowSelected)="onCrossFilter($event.field, $event.value)"
                />
              } @else if (w.kind === 'report' && w.reportConfig) {
                <gp-tabular-report
                  [title]="w.title"
                  [rows]="ds.rows"
                  [config]="w.reportConfig"
                  [filters]="filters()"
                />
              }
            </div>
          }
        </div>
      }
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
        flex-wrap: wrap;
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

        &--active {
          background: var(--gp-color-primary, #4f46e5);
          color: var(--gp-color-primary-text, #ffffff);
          border-color: var(--gp-color-primary, #4f46e5);
        }
      }
      .gp-dashboard-designer__grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
      }
      .gp-dashboard-designer__cell--wide {
        grid-column: 1 / -1;
      }
      .gp-dashboard-designer__cell--design {
        padding: 0.5rem;
        border: 2px dashed var(--gp-color-primary, #4f46e5);
        border-radius: var(--gp-radius-lg, 12px);
        background: color-mix(in oklch, var(--gp-color-primary, #4f46e5) 4%, transparent);
      }
      .gp-dashboard-designer__widget-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
      }
      .gp-dashboard-designer__widget-tag {
        font-size: 0.7rem;
        font-weight: 700;
        padding: 0.15rem 0.45rem;
        border-radius: 4px;
        background: var(--gp-color-primary, #4f46e5);
        color: var(--gp-color-primary-text, #ffffff);
      }
      .gp-dashboard-designer__widget-actions {
        display: flex;
        gap: 0.3rem;
      }
      .gp-dashboard-designer__mini-btn {
        padding: 0.2rem 0.5rem;
        font-size: 0.72rem;
        font-weight: 600;
        border-radius: 4px;
        border: 1px solid var(--gp-color-border, #cbd5e1);
        background: var(--gp-color-surface, #ffffff);
        color: var(--gp-color-text, #1e293b);
        cursor: pointer;

        &--danger {
          border-color: var(--gp-color-danger, #dc2626);
          color: var(--gp-color-danger, #dc2626);
        }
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
  public catalog = input<GpAnalyticsCatalog | null>(null);
  public dataset = input<GpAnalyticsDataset | null>(null);
  public widgetDefinitions = model<GpAnalyticsWidgetDefinition[]>([]);
  public widgets = model<GpDashboardWidgetConfig[]>([]);
  public filters = model<GpAnalyticsFilter[]>([]);
  public designMode = model<boolean>(false);
  public allowDesignMode = input<boolean>(true);

  public configExported = output<string>();

  protected crossFilterEnabled = signal<boolean>(true);

  protected totalWidgetCount = computed(() =>
    this.catalog() ? this.widgetDefinitions().length : this.widgets().length
  );

  protected filterDimensions = computed<GpAnalyticsDimension[]>(() => {
    const ds = this.dataset();
    if (ds) {
      return ds.dimensions;
    }
    const tables = GpAnalyticsEngine.getAllTables(this.catalog());
    const primary = tables[0];
    if (!primary) {
      return [];
    }
    return primary.fields
      .filter((f) => f.dataType === 'string')
      .slice(0, 3)
      .map((f) => ({ field: f.field, label: f.label, type: 'string' as const }));
  });

  protected filterRows = computed<Record<string, any>[]>(() => {
    const ds = this.dataset();
    if (ds) {
      return ds.rows;
    }
    const tables = GpAnalyticsEngine.getAllTables(this.catalog());
    return tables[0]?.rows ?? [];
  });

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

  protected moveWidget(index: number, delta: -1 | 1): void {
    const list = [...this.widgetDefinitions()];
    const target = index + delta;
    if (target < 0 || target >= list.length) {
      return;
    }
    const [moved] = list.splice(index, 1);
    list.splice(target, 0, moved);
    this.widgetDefinitions.set(list);
  }

  protected toggleSpan(id: string): void {
    this.widgetDefinitions.update((list) =>
      list.map((w) => (w.id === id ? { ...w, colSpan: w.colSpan === 2 ? 1 : 2 } : w))
    );
  }

  protected removeWidget(id: string): void {
    this.widgetDefinitions.update((list) => list.filter((w) => w.id !== id));
  }

  public exportConfig(): string {
    const json = JSON.stringify(
      {
        version: '1.4.0',
        catalogId: this.catalog()?.id ?? this.dataset()?.id,
        widgets: this.catalog() ? this.widgetDefinitions() : this.widgets(),
        filters: this.filters()
      },
      null,
      2
    );
    this.configExported.emit(json);
    return json;
  }
}

import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  input,
  model,
  output,
  signal,
  computed,
  effect
} from '@angular/core';
import { GpGrid, GpGridWidget, GpGridItem, GpGridDeviceMode } from '@generatedpixel/gp-grid';
import {
  GpAnalyticsCatalog,
  GpAnalyticsDataset,
  GpAnalyticsDimension,
  GpAnalyticsFilter,
  GpAnalyticsWidgetDefinition,
  GpAnalyticsWidgetLibrary,
  GpDashboardWidgetConfig
} from '../../models/analytics.models';
import { GpAnalyticsEngine } from '../../engine/analytics-engine';
import { GpAnalyticsSerializer } from '../../engine/analytics-serializer';
import { generateAnalyticsId } from '../../utils/uuid-v7';
import { GpFilterBar } from '../filter-bar/filter-bar';
import { GpAnalyticalChart } from '../analytical-chart/analytical-chart';
import { GpPivotGrid } from '../pivot-grid/pivot-grid';
import { GpTabularReport } from '../tabular-report/tabular-report';
import { GpAnalyticsWidget } from '../analytics-widget/analytics-widget';

/**
 * Interactive & Self-Service BI Dashboard (`<gp-dashboard-designer>`).
 * Powered by `@generatedpixel/gp-grid` for full drag-and-drop repositioning, edge/corner resizing,
 * and Desktop / Tablet / Mobile multi-device authoring in Design Mode, while remaining locked and
 * interactive (with click-to-cross-filter) in View Mode.
 */
@Component({
  selector: 'gp-dashboard-designer',
  imports: [GpGrid, GpGridWidget, GpFilterBar, GpAnalyticalChart, GpPivotGrid, GpTabularReport, GpAnalyticsWidget],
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
              • Design Mode (Drag &amp; Resize via gp-grid)
            }
          </span>
        </div>
        <div class="gp-dashboard-designer__controls">
          @if (designMode() && catalog()) {
            <div class="gp-dashboard-designer__devices" role="group" aria-label="Device layout mode">
              @for (d of devices; track d) {
                <button
                  type="button"
                  class="gp-dashboard-designer__btn"
                  [class.gp-dashboard-designer__btn--active]="deviceMode() === d"
                  [attr.aria-pressed]="deviceMode() === d"
                  (click)="deviceMode.set(d)"
                >
                  {{ d }}
                </button>
              }
            </div>
          }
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

      <!-- Catalog-driven Self-Service Dashboard powered by @generatedpixel/gp-grid -->
      @if (catalog()) {
        <div
          class="gp-dashboard-designer__workspace"
          [class.gp-dashboard-designer__workspace--with-lib]="designMode() && widgetLibraries().length > 0"
        >
          @if (designMode() && widgetLibraries().length > 0) {
            <aside class="gp-dashboard-designer__lib-pane" aria-label="Widget libraries">
              <div class="gp-dashboard-designer__lib-title">Widget Libraries</div>
              @for (lib of widgetLibraries(); track lib.id) {
                <div class="gp-dashboard-designer__lib-group">
                  <div class="gp-dashboard-designer__lib-name">
                    {{ lib.name }} ({{ lib.widgets.length }})
                  </div>
                  @for (w of lib.widgets; track w.id) {
                    <div class="gp-dashboard-designer__lib-item">
                      <div class="gp-dashboard-designer__lib-item-info">
                        <strong>{{ w.title }}</strong>
                        <span>{{ w.kind.toUpperCase() }}</span>
                      </div>
                      <button
                        type="button"
                        class="gp-dashboard-designer__btn gp-dashboard-designer__btn--active"
                        [attr.aria-label]="'Add ' + w.title + ' to dashboard'"
                        (click)="addWidgetFromLibrary(w)"
                      >
                        + Add
                      </button>
                    </div>
                  }
                </div>
              }
            </aside>
          }

          <div class="gp-dashboard-designer__canvas">
            @if (widgetDefinitions().length > 0) {
              <gp-grid
                [(items)]="gridItems"
                [(deviceMode)]="deviceMode"
                [columns]="12"
                [rowHeight]="92"
                [gap]="14"
                [readonly]="!designMode()"
                [showGridLines]="designMode()"
                [showLockButton]="designMode()"
                (itemRemoved)="onGridItemRemoved($event)"
              >
                <ng-template #widgetTemplate let-item>
                  @if (widgetMap().get(item.id); as w) {
                    <gp-grid-widget
                      [item]="item"
                      [title]="w.title"
                      [badge]="w.kind.toUpperCase()"
                      [draggable]="designMode()"
                      [resizable]="designMode()"
                      [closeable]="designMode()"
                      [showLockButton]="designMode()"
                      (close)="removeWidget(w.id)"
                    >
                      <div class="gp-dashboard-designer__widget-body">
                        <gp-analytics-widget
                          [widget]="w"
                          [catalog]="catalog()"
                          [filters]="filters()"
                          [embedded]="true"
                          (crossFilter)="onCrossFilter($event.field, $event.value)"
                        />
                      </div>
                    </gp-grid-widget>
                  }
                </ng-template>
              </gp-grid>
            } @else {
              <div class="gp-dashboard-designer__empty">
                No widgets on this dashboard yet. Toggle Design Mode to add widgets from your Widget Libraries.
              </div>
            }
          </div>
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
      .gp-dashboard-designer__controls,
      .gp-dashboard-designer__devices {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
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
        text-transform: capitalize;

        &--active {
          background: var(--gp-color-primary, #4f46e5);
          color: var(--gp-color-primary-text, #ffffff);
          border-color: var(--gp-color-primary, #4f46e5);
        }
      }
      .gp-dashboard-designer__workspace {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 1rem;
        align-items: start;
      }
      .gp-dashboard-designer__workspace--with-lib {
        grid-template-columns: 260px minmax(0, 1fr);
      }
      @media (max-width: 960px) {
        .gp-dashboard-designer__workspace--with-lib {
          grid-template-columns: 1fr;
        }
      }
      .gp-dashboard-designer__lib-pane {
        border: 1px solid var(--gp-color-border, #e2e8f0);
        border-radius: var(--gp-radius-lg, 10px);
        background: var(--gp-color-surface, #ffffff);
        padding: 0.85rem;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
      .gp-dashboard-designer__lib-title {
        font-size: 0.78rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--gp-color-text-muted, #526071);
        padding-bottom: 0.4rem;
        border-bottom: 1px solid var(--gp-color-divider, #e2e8f0);
      }
      .gp-dashboard-designer__lib-group {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
      }
      .gp-dashboard-designer__lib-name {
        font-size: 0.8rem;
        font-weight: 700;
      }
      .gp-dashboard-designer__lib-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        padding: 0.45rem 0.55rem;
        border-radius: var(--gp-radius-sm, 6px);
        border: 1px solid var(--gp-color-border, #e2e8f0);
        background: var(--gp-color-surface-raised, #f8fafc);
      }
      .gp-dashboard-designer__lib-item-info {
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
        min-width: 0;
        font-size: 0.78rem;

        strong {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        span {
          font-size: 0.68rem;
          color: var(--gp-color-text-muted, #526071);
        }
      }
      .gp-dashboard-designer__canvas {
        min-width: 0;
      }
      .gp-dashboard-designer__empty {
        padding: 2rem;
        text-align: center;
        border: 1.5px dashed var(--gp-color-border, #cbd5e1);
        border-radius: var(--gp-radius-lg, 10px);
        color: var(--gp-color-text-muted, #526071);
      }
      .gp-dashboard-designer__widget-body {
        flex: 1 1 auto;
        height: 100%;
        width: 100%;
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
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
  public dashboardId = input<string>(generateAnalyticsId());
  public title = input<string>('');
  public catalog = input<GpAnalyticsCatalog | null>(null);
  public dataset = input<GpAnalyticsDataset | null>(null);
  public widgetLibraries = input<GpAnalyticsWidgetLibrary[]>([]);
  public widgetDefinitions = model<GpAnalyticsWidgetDefinition[]>([]);
  public widgets = model<GpDashboardWidgetConfig[]>([]);
  public filters = model<GpAnalyticsFilter[]>([]);
  public designMode = model<boolean>(false);
  public deviceMode = model<GpGridDeviceMode>('desktop');
  public allowDesignMode = input<boolean>(true);

  public configExported = output<string>();

  protected readonly devices: GpGridDeviceMode[] = ['desktop', 'tablet', 'mobile', 'auto'];
  protected readonly crossFilterEnabled = signal<boolean>(true);
  protected readonly gridItems = signal<GpGridItem[]>([]);

  protected widgetMap = computed(() => {
    const map = new Map<string, GpAnalyticsWidgetDefinition>();
    for (const w of this.widgetDefinitions()) {
      map.set(w.id, w);
    }
    return map;
  });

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

  constructor() {
    effect(() => {
      const defs = this.widgetDefinitions();
      const existing = this.gridItems();
      const existingById = new Map(existing.map((i) => [i.id, i]));
      let cursorX = 0;
      let cursorY = 0;
      let rowMaxH = 0;

      for (const item of existing) {
        if (defs.some((d) => d.id === item.id)) {
          cursorY = Math.max(cursorY, item.y + item.h);
        }
      }

      const nextItems: GpGridItem[] = [];
      for (const def of defs) {
        const prev = existingById.get(def.id);
        if (prev) {
          nextItems.push({ ...prev, title: def.title });
          continue;
        }
        const defaultW = def.colSpan === 2 || def.kind === 'pivot' || def.kind === 'table' ? 12 : 6;
        const defaultH = def.kind === 'kpi' ? 2 : def.kind === 'pivot' || def.kind === 'table' ? 5 : 4;
        if (cursorX + defaultW > 12) {
          cursorX = 0;
          cursorY += rowMaxH;
          rowMaxH = 0;
        }
        nextItems.push({
          id: def.id,
          title: def.title,
          x: cursorX,
          y: cursorY,
          w: defaultW,
          h: defaultH,
          minW: 3,
          minH: 2
        });
        cursorX += defaultW;
        rowMaxH = Math.max(rowMaxH, defaultH);
      }

      const changed =
        nextItems.length !== existing.length ||
        nextItems.some((item, idx) => item.id !== existing[idx]?.id || item.title !== existing[idx]?.title);
      if (changed) {
        this.gridItems.set(nextItems);
      }
    });
  }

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

  public addWidgetFromLibrary(widget: GpAnalyticsWidgetDefinition): void {
    const instance: GpAnalyticsWidgetDefinition = {
      ...widget,
      id: generateAnalyticsId()
    };
    this.widgetDefinitions.update((list) => [...list, instance]);
  }

  protected onGridItemRemoved(item: GpGridItem): void {
    this.removeWidget(item.id);
  }

  protected removeWidget(id: string): void {
    this.widgetDefinitions.update((list) => list.filter((w) => w.id !== id));
    this.gridItems.update((list) => list.filter((i) => i.id !== id));
  }

  public exportConfig(): string {
    const json = GpAnalyticsSerializer.exportDashboardJson({
      id: this.dashboardId(),
      name: this.title() || this.catalog()?.name || this.dataset()?.name || 'BI Dashboard',
      catalogId: this.catalog()?.id ?? this.dataset()?.id,
      deviceMode: this.deviceMode(),
      widgets: this.widgetDefinitions(),
      layout: this.gridItems().map((i) => ({
        id: i.id,
        x: i.x,
        y: i.y,
        w: i.w,
        h: i.h,
        locked: i.locked
      })),
      filters: this.filters()
    });
    this.configExported.emit(json);
    return json;
  }

  public loadDashboardJson(json: string): void {
    const dashboard = GpAnalyticsSerializer.importDashboardJson(json);
    if (dashboard.deviceMode) {
      this.deviceMode.set(dashboard.deviceMode);
    }
    if (dashboard.filters) {
      this.filters.set([...dashboard.filters]);
    }
    this.widgetDefinitions.set([...dashboard.widgets]);
    if (dashboard.layout && dashboard.layout.length > 0) {
      const titleById = new Map(dashboard.widgets.map((w) => [w.id, w.title]));
      this.gridItems.set(
        dashboard.layout.map((l) => ({
          id: l.id,
          title: titleById.get(l.id) ?? l.id,
          x: l.x,
          y: l.y,
          w: l.w,
          h: l.h,
          minW: 3,
          minH: 2,
          locked: l.locked
        }))
      );
    }
  }
}

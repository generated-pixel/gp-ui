import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, output, computed } from '@angular/core';
import { GpEmptyState } from '@generatedpixel/gp-ui';
import {
  GpAnalyticsCatalog,
  GpAnalyticsField,
  GpAnalyticsFilter,
  GpAnalyticsTable,
  GpAnalyticsWidgetDefinition,
  GpChartConfig,
  GpPivotConfig,
  GpReportConfig
} from '../../models/analytics.models';
import { GpAnalyticsEngine } from '../../engine/analytics-engine';
import { GpAnalyticalChart } from '../analytical-chart/analytical-chart';
import { GpPivotGrid } from '../pivot-grid/pivot-grid';
import { GpTabularReport } from '../tabular-report/tabular-report';

/**
 * Universal standalone BI Widget (`<gp-analytics-widget>`).
 * Can be placed anywhere in an Angular template WITHOUT a grid or dashboard,
 * or hosted inside `<gp-dashboard-designer>` / `@generatedpixel/gp-grid`.
 */
@Component({
  selector: 'gp-analytics-widget',
  imports: [GpEmptyState, GpAnalyticalChart, GpPivotGrid, GpTabularReport],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="gp-analytics-widget" role="region" [attr.aria-label]="widget().title">
      @if (!resolvedTable()) {
        <gp-empty-state
          icon="table"
          title="No data table found"
          [message]="'No data table found for widget &quot;' + widget().title + '&quot;.'"
        />
      } @else if (widget().kind === 'pivot' && pivotConfig()) {
        <gp-pivot-grid
          [title]="widget().title"
          [rows]="resolvedRows()"
          [config]="pivotConfig()!"
          [filters]="effectiveFilters()"
          [embedded]="embedded()"
          (rowSelected)="crossFilter.emit($event)"
        />
      } @else if (widget().kind === 'table' && reportConfig()) {
        <gp-tabular-report
          [title]="widget().title"
          [rows]="resolvedRows()"
          [config]="reportConfig()!"
          [filters]="effectiveFilters()"
          [embedded]="embedded()"
        />
      } @else if (chartConfig()) {
        <gp-analytical-chart
          [title]="widget().title"
          [rows]="resolvedRows()"
          [config]="chartConfig()!"
          [filters]="effectiveFilters()"
          [embedded]="embedded()"
          (pointSelected)="crossFilter.emit({ field: $event.field, value: $event.value })"
        />
      }
    </div>
  `,
  styles: `
    @layer gp.components {
      gp-analytics-widget {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        width: 100%;
        height: 100%;
        min-height: 0;
      }
      .gp-analytics-widget {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        width: 100%;
        height: 100%;
        min-height: 0;
      }
      .gp-analytics-widget__empty {
        padding: 1.25rem;
        border: 1px dashed var(--gp-color-border, #cbd5e1);
        border-radius: var(--gp-radius-lg, 10px);
        color: var(--gp-color-text-muted, #526071);
        text-align: center;
        font-size: 0.85rem;
      }
    }
  `
})
export class GpAnalyticsWidget {
  public widget = input.required<GpAnalyticsWidgetDefinition>();
  public catalog = input<GpAnalyticsCatalog | null>(null);
  public table = input<GpAnalyticsTable | null>(null);
  public filters = input<GpAnalyticsFilter[]>([]);
  public embedded = input<boolean>(false);

  public crossFilter = output<{ field: string; value: string }>();

  protected resolvedTable = computed<GpAnalyticsTable | null>(() => {
    if (this.table()) {
      return this.table();
    }
    const w = this.widget();
    const id = w.query?.tableId || w.tableId;
    if (!id) {
      const all = GpAnalyticsEngine.getAllTables(this.catalog());
      return all.length > 0 ? all[0] : null;
    }
    return GpAnalyticsEngine.resolveJoinedTable(this.catalog(), id, w.query?.joinIds) ?? null;
  });

  protected effectiveFilters = computed<GpAnalyticsFilter[]>(() => {
    const queryFilters = this.widget().query?.filters ?? [];
    return [...queryFilters, ...this.filters()];
  });

  protected resolvedRows = computed<Record<string, any>[]>(() => {
    const tbl = this.resolvedTable();
    if (!tbl) {
      return [];
    }
    const q = this.widget().query;
    if (q && this.widget().kind === 'table') {
      return GpAnalyticsEngine.executeQuery(tbl, q, this.filters()).rows;
    }
    return tbl.rows;
  });

  private findField(fieldName?: string): GpAnalyticsField | undefined {
    const tbl = this.resolvedTable();
    if (!tbl) {
      return undefined;
    }
    if (fieldName) {
      return tbl.fields.find((f) => f.field === fieldName);
    }
    return tbl.fields[0];
  }

  private mapFormat(dataType?: string): 'number' | 'currency' | 'percent' | undefined {
    if (dataType === 'currency' || dataType === 'percent' || dataType === 'number') {
      return dataType;
    }
    return 'number';
  }

  protected chartConfig = computed<GpChartConfig | null>(() => {
    const w = this.widget();
    const tbl = this.resolvedTable();
    if (!tbl || w.kind === 'table' || w.kind === 'pivot') {
      return null;
    }
    const dim =
      w.dimensionField ||
      w.query?.groupBy?.[0] ||
      tbl.fields.find((f) => f.dataType === 'string' || f.dataType === 'date')?.field ||
      tbl.fields[0]?.field ||
      '';
    const measureMeta =
      this.findField(w.measureField) ||
      tbl.fields.find((f) => f.dataType === 'currency' || f.dataType === 'number' || f.dataType === 'percent') ||
      tbl.fields[0];

    if (!measureMeta) {
      return null;
    }

    const agg = w.aggregation || (measureMeta.defaultAggregation && measureMeta.defaultAggregation !== 'none'
      ? measureMeta.defaultAggregation
      : measureMeta.dataType === 'string' || measureMeta.dataType === 'boolean'
        ? 'count'
        : 'sum');

    return {
      type: w.kind,
      dimensionField: dim,
      measure: {
        field: measureMeta.field,
        label: measureMeta.label,
        aggregation: agg,
        formula: measureMeta.formula,
        format: this.mapFormat(measureMeta.dataType)
      },
      topN: w.topN || w.query?.limit,
      sortDirection: 'desc'
    };
  });

  protected pivotConfig = computed<GpPivotConfig | null>(() => {
    const w = this.widget();
    const tbl = this.resolvedTable();
    if (!tbl || w.kind !== 'pivot') {
      return null;
    }
    const strFields = tbl.fields.filter((f) => f.dataType === 'string' || f.dataType === 'date');
    const rowField = w.dimensionField || w.query?.groupBy?.[0] || strFields[0]?.field || tbl.fields[0]?.field || '';
    const columnField = w.columnField || w.query?.groupBy?.[1] || strFields[1]?.field;
    const measureMeta =
      this.findField(w.measureField) ||
      tbl.fields.find((f) => f.dataType === 'currency' || f.dataType === 'number' || f.dataType === 'percent') ||
      tbl.fields[0];
    if (!measureMeta) {
      return null;
    }
    const agg = w.aggregation || (measureMeta.dataType === 'string' ? 'count' : 'sum');
    return {
      rowField,
      columnField,
      measure: {
        field: measureMeta.field,
        label: measureMeta.label,
        aggregation: agg,
        formula: measureMeta.formula,
        format: this.mapFormat(measureMeta.dataType)
      }
    };
  });

  protected reportConfig = computed<GpReportConfig | null>(() => {
    const w = this.widget();
    const tbl = this.resolvedTable();
    if (!tbl || w.kind !== 'table') {
      return null;
    }
    const q = w.query;
    const selectedFields = q?.selectedFields?.length
      ? q.selectedFields
      : tbl.fields.map((f) => ({ field: f.field, label: f.label, aggregation: f.defaultAggregation }));

    return {
      groupBy: !q && w.dimensionField ? w.dimensionField : undefined,
      columns: selectedFields.map((sf) => {
        const meta = tbl.fields.find((f) => f.field === sf.field);
        const dt = meta?.dataType ?? 'string';
        const fmt = dt === 'string' || dt === 'boolean' ? 'text' : dt;
        const agg =
          sf.aggregation && sf.aggregation !== 'none'
            ? sf.aggregation
            : dt === 'currency' || dt === 'number'
              ? 'sum'
              : undefined;
        return {
          field: sf.field,
          header: sf.label || meta?.label || sf.field,
          format: fmt,
          aggregation: agg,
          formula: !q ? meta?.formula : undefined
        };
      })
    };
  });
}

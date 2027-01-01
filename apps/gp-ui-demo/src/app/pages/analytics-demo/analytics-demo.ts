import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import {
  GpAnalyticsDataset,
  GpAnalyticsFilter,
  GpDashboardDesigner,
  GpDashboardWidgetConfig
} from '@generatedpixel/gp-analytics';
import { GpBadge } from 'gp-ui';
import { DocCode } from '../../shared/doc-code';

@Component({
  selector: 'app-analytics-demo',
  imports: [GpDashboardDesigner, GpBadge, DocCode],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="doc-section">
      <div class="doc-section-title">
        <span>&#64;generatedpixel/gp-analytics — BI, Reporting &amp; Dashboard Studio</span>
        <gp-badge value="GA v1.4.0" severity="success" size="sm" />
      </div>
      <p class="doc-section-desc">
        Modular Angular 22.3 Business Intelligence suite featuring <code>&lt;gp-filter-bar&gt;</code>,
        <code>&lt;gp-analytical-chart&gt;</code> (Bar, Horizontal Bar, Line, Donut, KPI),
        <code>&lt;gp-pivot-grid&gt;</code> with CSV export, <code>&lt;gp-tabular-report&gt;</code> with group subtotals,
        and <code>&lt;gp-dashboard-designer&gt;</code> with click-to-cross-filter. Click any bar, slice, or pivot row to
        cross-filter the entire dashboard!
      </p>

      <gp-dashboard-designer
        title="Executive Revenue & Margin BI Studio"
        [dataset]="dataset"
        [(widgets)]="widgets"
        [(filters)]="filters"
        (configExported)="lastExport.set($event)"
      />

      @if (lastExport()) {
        <div style="margin-top: 1rem">
          <doc-code [code]="lastExport()" language="json" />
        </div>
      }
    </div>
  `
})
export class AnalyticsDemoPage {
  protected readonly filters = signal<GpAnalyticsFilter[]>([]);
  protected readonly lastExport = signal<string>('');

  protected readonly dataset: GpAnalyticsDataset = {
    id: 'exec-sales',
    name: 'Global Sales & Margin Dataset',
    dimensions: [
      { field: 'region', label: 'Region' },
      { field: 'product', label: 'Product' },
      { field: 'quarter', label: 'Quarter' }
    ],
    measures: [
      { field: 'revenue', label: 'Revenue', aggregation: 'sum', format: 'currency' },
      { field: 'profit', label: 'Profit', aggregation: 'sum', formula: 'revenue - cost', format: 'currency' }
    ],
    rows: [
      { region: 'North America', product: 'gp-ui Enterprise', quarter: 'Q1', revenue: 48000, cost: 14000 },
      { region: 'North America', product: 'gp-grid Studio', quarter: 'Q1', revenue: 31000, cost: 10500 },
      { region: 'North America', product: 'gp-analytics BI', quarter: 'Q2', revenue: 54000, cost: 16200 },
      { region: 'Europe', product: 'gp-ui Enterprise', quarter: 'Q1', revenue: 41000, cost: 13200 },
      { region: 'Europe', product: 'gp-grid Studio', quarter: 'Q2', revenue: 28500, cost: 9100 },
      { region: 'Europe', product: 'gp-analytics BI', quarter: 'Q2', revenue: 46000, cost: 14800 },
      { region: 'APAC', product: 'gp-ui Enterprise', quarter: 'Q1', revenue: 36000, cost: 11000 },
      { region: 'APAC', product: 'gp-analytics BI', quarter: 'Q2', revenue: 39500, cost: 12100 }
    ]
  };

  protected readonly widgets = signal<GpDashboardWidgetConfig[]>([
    {
      id: 'kpi-rev',
      title: 'Total Revenue',
      kind: 'kpi',
      chartConfig: {
        type: 'kpi',
        dimensionField: 'region',
        measure: { field: 'revenue', label: 'Gross Revenue', aggregation: 'sum', format: 'currency' }
      }
    },
    {
      id: 'kpi-profit',
      title: 'Net Profit (Formula: revenue - cost)',
      kind: 'kpi',
      chartConfig: {
        type: 'kpi',
        dimensionField: 'region',
        measure: { field: 'profit', label: 'Calculated Profit', aggregation: 'sum', formula: 'revenue - cost', format: 'currency' }
      }
    },
    {
      id: 'chart-product',
      title: 'Revenue by Product (Click to Cross-Filter)',
      kind: 'chart',
      chartConfig: {
        type: 'bar',
        dimensionField: 'product',
        measure: { field: 'revenue', label: 'Revenue', aggregation: 'sum', format: 'currency' },
        sortDirection: 'desc'
      }
    },
    {
      id: 'chart-region',
      title: 'Profit Share by Region',
      kind: 'chart',
      chartConfig: {
        type: 'donut',
        dimensionField: 'region',
        measure: { field: 'profit', label: 'Profit', aggregation: 'sum', formula: 'revenue - cost', format: 'currency' }
      }
    },
    {
      id: 'pivot-matrix',
      title: 'Region × Product Profit Pivot Matrix',
      kind: 'pivot',
      colSpan: 2,
      pivotConfig: {
        rowField: 'region',
        columnField: 'product',
        measure: { field: 'profit', label: 'Profit', aggregation: 'sum', formula: 'revenue - cost', format: 'currency' }
      }
    },
    {
      id: 'banded-report',
      title: 'Grouped Sales & Profit Ledger',
      kind: 'report',
      colSpan: 2,
      reportConfig: {
        groupBy: 'region',
        columns: [
          { field: 'product', header: 'Product' },
          { field: 'quarter', header: 'Quarter' },
          { field: 'revenue', header: 'Revenue', format: 'currency', aggregation: 'sum' },
          { field: 'cost', header: 'Cost', format: 'currency', aggregation: 'sum' },
          { field: 'profit', header: 'Profit', format: 'currency', formula: 'revenue - cost', aggregation: 'sum' }
        ]
      }
    }
  ]);
}

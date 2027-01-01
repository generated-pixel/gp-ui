import { TestBed } from '@angular/core/testing';
import { describe, it, expect } from 'vitest';
import { GpAnalyticsEngine } from './engine/analytics-engine';
import { GpAnalyticsQueryService } from './services/analytics-query.service';
import { GpPivotGrid } from './components/pivot-grid/pivot-grid';
import { GpTabularReport } from './components/tabular-report/tabular-report';
import { GpAnalyticalChart } from './components/analytical-chart/analytical-chart';
import { GpFilterBar } from './components/filter-bar/filter-bar';
import { GpDashboardDesigner } from './components/dashboard-designer/dashboard-designer';

const SAMPLE_ROWS = [
  { region: 'North', product: 'Cloud', revenue: 1200, cost: 400 },
  { region: 'North', product: 'Grid', revenue: 800, cost: 300 },
  { region: 'South', product: 'Cloud', revenue: 1500, cost: 500 },
  { region: 'South', product: 'Grid', revenue: 500, cost: 200 }
];

describe('@generatedpixel/gp-analytics', () => {
  it('computes pivot matrix with calculated measures via GpExpressionEvaluator', () => {
    const pivot = GpAnalyticsEngine.computePivot(SAMPLE_ROWS, {
      rowField: 'region',
      columnField: 'product',
      measure: { field: 'profit', label: 'Profit', aggregation: 'sum', formula: 'revenue - cost', format: 'currency' }
    });

    expect(pivot.columns).toEqual(['Cloud', 'Grid']);
    expect(pivot.rows.length).toBe(2);
    expect(pivot.rows[0].key).toBe('North');
    expect(pivot.rows[0].cells['Cloud']).toBe(800);
    expect(pivot.rows[0].total).toBe(1300);
    expect(pivot.grandTotal).toBe(2600);

    const csv = GpAnalyticsEngine.exportPivotToCsv(pivot);
    expect(csv).toContain('region,Cloud,Grid,Total');
    expect(csv).toContain('Grand Total,1800,800,2600');
  });

  it('computes banded tabular reports with group subtotals and grand totals', () => {
    const report = GpAnalyticsEngine.computeReport(SAMPLE_ROWS, {
      groupBy: 'region',
      columns: [
        { field: 'product', header: 'Product' },
        { field: 'revenue', header: 'Revenue', format: 'currency', aggregation: 'sum' },
        { field: 'profit', header: 'Profit', format: 'currency', formula: 'revenue - cost', aggregation: 'sum' }
      ]
    });

    expect(report.totalRows).toBe(4);
    expect(report.groups.length).toBe(2);
    expect(report.groups[0].subtotals['revenue']).toBe(2000);
    expect(report.grandTotals['profit']).toBe(2600);
  });

  it('computes chart series with topN, sortDirection, and percentages', () => {
    const series = GpAnalyticsEngine.computeChartSeries(SAMPLE_ROWS, {
      type: 'bar',
      dimensionField: 'product',
      measure: { field: 'revenue', label: 'Revenue', aggregation: 'sum', format: 'currency' },
      sortDirection: 'desc'
    });

    expect(series.total).toBe(4000);
    expect(series.points[0].label).toBe('Cloud');
    expect(series.points[0].value).toBe(2700);
    expect(series.points[0].percent).toBeCloseTo(0.675, 3);
  });

  it('supports cross-filtering via GpAnalyticsQueryService', () => {
    const svc = new GpAnalyticsQueryService();
    svc.registerDataset({
      id: 'sales',
      name: 'Sales',
      dimensions: [{ field: 'region', label: 'Region' }],
      measures: [{ field: 'revenue', label: 'Revenue', aggregation: 'sum' }],
      rows: SAMPLE_ROWS
    });

    svc.toggleCrossFilter('region', 'South');
    const pivot = svc.queryPivot('sales', {
      rowField: 'region',
      columnField: 'product',
      measure: { field: 'revenue', label: 'Revenue', aggregation: 'sum' }
    });
    expect(pivot.rows.length).toBe(1);
    expect(pivot.grandTotal).toBe(2000);

    svc.toggleCrossFilter('region', 'South');
    expect(svc.activeFilters().length).toBe(0);
  });

  it('renders <gp-pivot-grid>, <gp-tabular-report>, <gp-analytical-chart>, <gp-filter-bar>, and <gp-dashboard-designer>', () => {
    TestBed.configureTestingModule({
      imports: [GpPivotGrid, GpTabularReport, GpAnalyticalChart, GpFilterBar, GpDashboardDesigner]
    });

    const fixture = TestBed.createComponent(GpDashboardDesigner);
    fixture.componentRef.setInput('title', 'Executive Sales BI');
    fixture.componentRef.setInput('dataset', {
      id: 'sales',
      name: 'Sales',
      dimensions: [{ field: 'region', label: 'Region' }],
      measures: [{ field: 'revenue', label: 'Revenue', aggregation: 'sum', format: 'currency' }],
      rows: SAMPLE_ROWS
    });
    fixture.componentRef.setInput('widgets', [
      {
        id: 'w1',
        title: 'Revenue by Product',
        kind: 'chart',
        chartConfig: {
          type: 'bar',
          dimensionField: 'product',
          measure: { field: 'revenue', label: 'Revenue', aggregation: 'sum', format: 'currency' }
        }
      },
      {
        id: 'w2',
        title: 'Regional Pivot',
        kind: 'pivot',
        pivotConfig: {
          rowField: 'region',
          columnField: 'product',
          measure: { field: 'revenue', label: 'Revenue', aggregation: 'sum', format: 'currency' }
        }
      }
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('gp-filter-bar')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('gp-analytical-chart')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('gp-pivot-grid')).toBeTruthy();
  });
});

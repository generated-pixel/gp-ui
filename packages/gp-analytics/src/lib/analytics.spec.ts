import { TestBed } from '@angular/core/testing';
import { GpAnalyticsEngine, GpAnalyticsQueryService, GpPivotGrid } from '../public-api';

describe('@generatedpixel/gp-analytics BI & Reporting Suite', () => {
  const salesRows = [
    { region: 'North', quarter: 'Q1', revenue: 100, cost: 60 },
    { region: 'North', quarter: 'Q2', revenue: 150, cost: 80 },
    { region: 'South', quarter: 'Q1', revenue: 200, cost: 110 },
    { region: 'South', quarter: 'Q2', revenue: 250, cost: 120 }
  ];

  it('computes pivot matrices, filters, and calculated formula measures via gp-rules', () => {
    const pivot = GpAnalyticsEngine.computePivot(salesRows, {
      rowField: 'region',
      columnField: 'quarter',
      measure: { field: 'profit', label: 'Profit', aggregation: 'sum', formula: 'revenue - cost' }
    });

    expect(pivot.columns).toEqual(['Q1', 'Q2']);
    expect(pivot.rows.length).toBe(2);
    expect(pivot.rows[0].key).toBe('North');
    expect(pivot.rows[0].cells['Q1']).toBe(40);
    expect(pivot.rows[0].cells['Q2']).toBe(70);
    expect(pivot.rows[0].total).toBe(110);
    expect(pivot.grandTotal).toBe(330);
  });

  it('manages datasets and active cross-filters in GpAnalyticsQueryService', () => {
    TestBed.configureTestingModule({});
    const query = TestBed.inject(GpAnalyticsQueryService);
    query.registerDataset({
      id: 'sales',
      name: 'Sales',
      dimensions: [{ field: 'region', label: 'Region' }],
      measures: [{ field: 'revenue', label: 'Revenue', aggregation: 'sum' }],
      rows: salesRows
    });

    query.addOrUpdateFilter({ field: 'region', operator: 'eq', value: 'South' });
    const pivot = query.queryPivot('sales', {
      rowField: 'region',
      columnField: 'quarter',
      measure: { field: 'revenue', label: 'Revenue', aggregation: 'sum' }
    });

    expect(pivot.rows.length).toBe(1);
    expect(pivot.grandTotal).toBe(450);
    query.clearFilters();
  });

  it('renders <gp-pivot-grid> with computed cells and grand totals', () => {
    TestBed.configureTestingModule({ imports: [GpPivotGrid] });
    const fixture = TestBed.createComponent(GpPivotGrid);
    fixture.componentRef.setInput('title', 'Regional Revenue');
    fixture.componentRef.setInput('rows', salesRows);
    fixture.componentRef.setInput('config', {
      rowField: 'region',
      columnField: 'quarter',
      measure: { field: 'revenue', label: 'Revenue', aggregation: 'sum', format: 'currency' }
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Regional Revenue');
    expect(fixture.nativeElement.textContent).toContain('North');
    expect(fixture.nativeElement.textContent).toContain('$700');
  });
});

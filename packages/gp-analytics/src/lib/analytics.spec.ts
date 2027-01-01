import { TestBed } from '@angular/core/testing';
import { describe, it, expect } from 'vitest';
import { GpAnalyticsEngine } from './engine/analytics-engine';
import { GpAnalyticsSerializer } from './engine/analytics-serializer';
import { GpAnalyticsQueryService } from './services/analytics-query.service';
import { generateAnalyticsId, isUuidV7 } from './utils/uuid-v7';
import { GpAnalyticsCatalog, getAllowedAggregationsForType } from './models/analytics.models';
import { GpPivotGrid } from './components/pivot-grid/pivot-grid';
import { GpTabularReport } from './components/tabular-report/tabular-report';
import { GpAnalyticalChart } from './components/analytical-chart/analytical-chart';
import { GpFilterBar } from './components/filter-bar/filter-bar';
import { GpDashboardDesigner } from './components/dashboard-designer/dashboard-designer';
import { GpAnalyticsWidget } from './components/analytics-widget/analytics-widget';
import { GpAnalyticsDesigner } from './components/analytics-designer/analytics-designer';

const SAMPLE_ROWS = [
  { region: 'North', product: 'Cloud', customerId: 'c1', orderDate: '2026-01-10', revenue: 1200, cost: 400 },
  { region: 'North', product: 'Grid', customerId: 'c2', orderDate: '2026-02-15', revenue: 800, cost: 300 },
  { region: 'South', product: 'Cloud', customerId: 'c1', orderDate: '2026-03-01', revenue: 1500, cost: 500 },
  { region: 'South', product: 'Grid', customerId: 'c2', orderDate: '2026-04-20', revenue: 500, cost: 200 }
];

const SAMPLE_CATALOG: GpAnalyticsCatalog = {
  id: 'corp-bi',
  name: 'Corporate BI Catalog',
  groups: [
    {
      id: 'sales-group',
      name: 'Sales & Finance',
      tables: [
        {
          id: 'orders',
          name: 'Orders',
          fields: [
            { field: 'region', label: 'Region', dataType: 'string' },
            { field: 'product', label: 'Product', dataType: 'string' },
            { field: 'customerId', label: 'Customer ID', dataType: 'string' },
            { field: 'orderDate', label: 'Order Date', dataType: 'date' },
            { field: 'revenue', label: 'Revenue', dataType: 'currency', defaultAggregation: 'sum' },
            { field: 'cost', label: 'Cost', dataType: 'currency', defaultAggregation: 'sum' },
            { field: 'profit', label: 'Profit', dataType: 'currency', formula: 'revenue - cost', defaultAggregation: 'sum' }
          ],
          rows: SAMPLE_ROWS
        },
        {
          id: 'customers',
          name: 'Customers',
          fields: [
            { field: 'id', label: 'ID', dataType: 'string' },
            { field: 'segment', label: 'Segment', dataType: 'string' }
          ],
          rows: [
            { id: 'c1', segment: 'Enterprise' },
            { id: 'c2', segment: 'Mid-Market' }
          ]
        }
      ]
    }
  ],
  relations: [
    {
      id: 'orders-customers',
      name: 'Customers (LEFT)',
      fromTableId: 'orders',
      fromField: 'customerId',
      toTableId: 'customers',
      toField: 'id',
      joinType: 'left'
    }
  ]
};

describe('@generatedpixel/gp-analytics', () => {
  it('returns type-aware aggregations based on field dataType', () => {
    expect(getAllowedAggregationsForType('currency')).toContain('sum');
    expect(getAllowedAggregationsForType('currency')).toContain('avg');
    expect(getAllowedAggregationsForType('string')).toEqual(['none', 'count', 'distinctCount']);
    expect(getAllowedAggregationsForType('date')).toEqual(['none', 'min', 'max', 'count', 'distinctCount']);
  });

  it('flattens tree-grouped catalog tables and executes grouped tabular queries with multi-table joins', () => {
    const tables = GpAnalyticsEngine.getAllTables(SAMPLE_CATALOG);
    expect(tables.length).toBe(2);

    const res = GpAnalyticsEngine.executeCatalogQuery(SAMPLE_CATALOG, {
      tableId: 'orders',
      joinIds: ['orders-customers'],
      groupBy: ['customers.segment'],
      selectedFields: [
        { field: 'revenue', aggregation: 'sum' },
        { field: 'profit', aggregation: 'sum' },
        { field: 'orderDate', aggregation: 'max' }
      ],
      sort: [{ field: 'revenue', direction: 'desc' }]
    });

    expect(res.totalRows).toBe(2);
    expect(res.rows[0]['customers.segment']).toBe('Enterprise');
    expect(res.rows[0]['revenue']).toBe(2700);
    expect(res.rows[0]['profit']).toBe(1800);
    expect(res.rows[0]['orderDate']).toBe('2026-03-01');
  });

  it('computes pivot matrix with calculated measures via GpExpressionEvaluator', () => {
    const pivot = GpAnalyticsEngine.computePivot(SAMPLE_ROWS, {
      rowField: 'region',
      columnField: 'product',
      measure: { field: 'profit', label: 'Profit', aggregation: 'sum', formula: 'revenue - cost', format: 'currency' }
    });

    expect(pivot.columns).toEqual(['Cloud', 'Grid']);
    expect(pivot.rows.length).toBe(2);
    expect(pivot.grandTotal).toBe(2600);
  });

  it('renders standalone <gp-analytics-widget> without a grid or dashboard', () => {
    TestBed.configureTestingModule({
      imports: [GpAnalyticsWidget]
    });

    const fixture = TestBed.createComponent(GpAnalyticsWidget);
    fixture.componentRef.setInput('catalog', SAMPLE_CATALOG);
    fixture.componentRef.setInput('widget', {
      id: 'standalone-kpi',
      title: 'Standalone Total Profit',
      kind: 'kpi',
      tableId: 'orders',
      dimensionField: 'region',
      measureField: 'profit',
      aggregation: 'sum'
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('gp-analytical-chart')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Standalone Total Profit');
  });

  it('starts <gp-analytics-designer> empty and disables tables not directly joined to selected tables', () => {
    const fourTableCatalog: GpAnalyticsCatalog = {
      id: generateAnalyticsId(),
      name: '4-Table Chain',
      groups: [
        {
          id: generateAnalyticsId(),
          name: 'Core',
          tables: [
            { id: 'A', name: 'Table A', fields: [{ id: generateAnalyticsId(), field: 'bId', label: 'B ID', dataType: 'string' }, { id: generateAnalyticsId(), field: 'val', label: 'Val', dataType: 'number' }], rows: [{ bId: '1', val: 10 }] },
            { id: 'B', name: 'Table B', fields: [{ id: generateAnalyticsId(), field: 'id', label: 'ID', dataType: 'string' }, { id: generateAnalyticsId(), field: 'name', label: 'Name', dataType: 'string' }], rows: [{ id: '1', name: 'Beta' }] },
            { id: 'C', name: 'Table C', fields: [{ id: generateAnalyticsId(), field: 'bId', label: 'B ID', dataType: 'string' }, { id: generateAnalyticsId(), field: 'tag', label: 'Tag', dataType: 'string' }], rows: [{ bId: '1', tag: 'Gamma' }] },
            { id: 'D', name: 'Table D', fields: [{ id: generateAnalyticsId(), field: 'bId', label: 'B ID', dataType: 'string' }, { id: generateAnalyticsId(), field: 'score', label: 'Score', dataType: 'number' }], rows: [{ bId: '1', score: 99 }] }
          ]
        }
      ],
      relations: [
        { id: generateAnalyticsId(), fromTableId: 'A', fromField: 'bId', toTableId: 'B', toField: 'id' },
        { id: generateAnalyticsId(), fromTableId: 'B', fromField: 'id', toTableId: 'C', toField: 'bId' },
        { id: generateAnalyticsId(), fromTableId: 'B', fromField: 'id', toTableId: 'D', toField: 'bId' }
      ]
    };

    TestBed.configureTestingModule({
      imports: [GpAnalyticsDesigner]
    });

    const fixture = TestBed.createComponent(GpAnalyticsDesigner);
    fixture.componentRef.setInput('catalog', fourTableCatalog);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;

    // 1. Initially nothing selected and all 4 tables enabled
    expect(fixture.nativeElement.querySelector('.gp-analytics-empty-state')).toBeTruthy();
    expect(cmp.isTableEnabled('A')).toBe(true);
    expect(cmp.isTableEnabled('B')).toBe(true);
    expect(cmp.isTableEnabled('C')).toBe(true);
    expect(cmp.isTableEnabled('D')).toBe(true);

    // 2. Expanding Table A does NOT add any fields
    cmp.toggleTableExpand('A');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.gp-analytics-empty-state')).toBeTruthy();

    // 3. Picking a field from Table A enables ONLY A and B; C and D are disabled
    const tableA = GpAnalyticsEngine.findTable(fourTableCatalog, 'A')!;
    const tableB = GpAnalyticsEngine.findTable(fourTableCatalog, 'B')!;
    cmp.addFieldFromTable(tableA, tableA.fields[1]);
    fixture.detectChanges();

    expect(cmp.isTableEnabled('A')).toBe(true);
    expect(cmp.isTableEnabled('B')).toBe(true);
    expect(cmp.isTableEnabled('C')).toBe(false);
    expect(cmp.isTableEnabled('D')).toBe(false);
    expect(fixture.nativeElement.querySelector('.gp-analytics-tabular-table')).toBeTruthy();

    // 4. Picking a field from Table B now unlocks C and D (directly joined to B)
    cmp.addFieldFromTable(tableB, tableB.fields[1]);
    fixture.detectChanges();

    expect(cmp.isTableEnabled('C')).toBe(true);
    expect(cmp.isTableEnabled('D')).toBe(true);

    // 5. Clearing all fields unlocks all 4 tables again
    cmp.clearAll();
    fixture.detectChanges();
    expect(cmp.isTableEnabled('A')).toBe(true);
    expect(cmp.isTableEnabled('C')).toBe(true);
    expect(cmp.isTableEnabled('D')).toBe(true);
  });

  it('supports cross-filtering via GpAnalyticsQueryService and renders <gp-dashboard-designer>', () => {
    const svc = new GpAnalyticsQueryService();
    svc.registerDataset({
      id: 'sales',
      name: 'Sales',
      dimensions: [{ field: 'region', label: 'Region' }],
      measures: [{ field: 'revenue', label: 'Revenue', aggregation: 'sum' }],
      rows: SAMPLE_ROWS
    });
    svc.toggleCrossFilter('region', 'South');
    expect(svc.activeFilters().length).toBe(1);

    TestBed.configureTestingModule({
      imports: [GpPivotGrid, GpTabularReport, GpAnalyticalChart, GpFilterBar, GpDashboardDesigner]
    });

    const fixture = TestBed.createComponent(GpDashboardDesigner);
    fixture.componentRef.setInput('title', 'Executive Sales BI');
    fixture.componentRef.setInput('catalog', SAMPLE_CATALOG);
    fixture.componentRef.setInput('widgetDefinitions', [
      {
        id: 'w1',
        title: 'Revenue by Product',
        kind: 'bar',
        tableId: 'orders',
        dimensionField: 'product',
        measureField: 'revenue',
        aggregation: 'sum'
      }
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('gp-filter-bar')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('gp-analytics-widget')).toBeTruthy();
  });

  it('round-trips Catalog, Dataset, Widget, Dashboard, and Workspace JSON with strict link validation', () => {
    const catJson = GpAnalyticsSerializer.exportCatalogJson(SAMPLE_CATALOG, { includeRows: true });
    const { catalog: loadedCatalog, validation } = GpAnalyticsSerializer.importCatalogJson(catJson);
    expect(validation.valid).toBe(true);
    expect(loadedCatalog.relations?.length).toBe(1);

    // Bidirectional join traversal: starting from customers -> orders works automatically
    const reverseRels = GpAnalyticsEngine.getRelationsForTable(loadedCatalog, 'customers');
    expect(reverseRels.length).toBe(1);
    expect(reverseRels[0].toTableId).toBe('orders');

    // Invalid relation fails validation
    const badCatalog = {
      ...SAMPLE_CATALOG,
      relations: [{ id: 'bad', fromTableId: 'orders', fromField: 'missingField', toTableId: 'customers', toField: 'id' }]
    };
    const badVal = GpAnalyticsSerializer.validateCatalog(badCatalog);
    expect(badVal.valid).toBe(false);
    expect(badVal.errors[0]).toContain('missingField');

    // Workspace round-trip
    const wsJson = GpAnalyticsSerializer.exportWorkspaceJson({
      catalog: SAMPLE_CATALOG,
      datasets: [{ id: 'ds-1', name: 'Orders by Segment', query: { tableId: 'orders', joinIds: ['orders-customers'], selectedFields: [{ field: 'revenue', aggregation: 'sum' }], groupBy: ['customers.segment'] } }],
      widgets: [{ id: 'w-1', title: 'Rev', kind: 'kpi', tableId: 'orders', measureField: 'revenue', aggregation: 'sum' }],
      dashboards: [{ id: 'd-1', name: 'Exec', widgets: [{ id: 'w-1', title: 'Rev', kind: 'kpi', tableId: 'orders', measureField: 'revenue', aggregation: 'sum' }] }]
    });
    const loadedWs = GpAnalyticsSerializer.importWorkspaceJson(wsJson);
    expect(loadedWs.datasets.length).toBe(1);
    expect(loadedWs.widgets.length).toBe(1);
    expect(loadedWs.dashboards.length).toBe(1);
  });

  it('generates monotonic RFC 9562 UUID v7 IDs and populates missing field IDs on export', () => {
    const ids = Array.from({ length: 10 }, () => generateAnalyticsId());
    for (let i = 0; i < ids.length; i++) {
      expect(isUuidV7(ids[i])).toBe(true);
      if (i > 0) {
        expect(ids[i - 1] <= ids[i]).toBe(true);
      }
    }

    const normalized = GpAnalyticsSerializer.ensureCatalogIds(SAMPLE_CATALOG);
    const tables = GpAnalyticsEngine.getAllTables(normalized);
    for (const t of tables) {
      for (const f of t.fields) {
        expect(isUuidV7(f.id)).toBe(true);
      }
    }
    const validation = GpAnalyticsSerializer.validateCatalog(normalized);
    expect(validation.valid).toBe(true);
    expect(validation.warnings.length).toBe(0);

    // Widget Library JSON round-trip
    const libJson = GpAnalyticsSerializer.exportWidgetLibraryJson({
      id: generateAnalyticsId(),
      name: 'Sales Library',
      widgets: [{ id: generateAnalyticsId(), title: 'Rev KPI', kind: 'kpi', tableId: 'orders', measureField: 'revenue', aggregation: 'sum' }]
    });
    const loadedLib = GpAnalyticsSerializer.importWidgetLibraryJson(libJson);
    expect(loadedLib.name).toBe('Sales Library');
    expect(loadedLib.widgets.length).toBe(1);
    expect(isUuidV7(loadedLib.id)).toBe(true);
  });
});

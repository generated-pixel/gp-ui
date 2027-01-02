import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  GpAnalyticsCatalog,
  GpAnalyticsDesigner,
  GpAnalyticsFilter,
  GpAnalyticsSerializer,
  GpAnalyticsWidget,
  GpAnalyticsWidgetDefinition,
  GpAnalyticsWidgetLibrary,
  GpDashboardDesigner,
  GpSavedDatasetDefinition,
  generateAnalyticsId
} from '@generatedpixel/gp-analytics';
import { GpBadge, GpButton, GpMessage, GpTextarea } from 'gp-ui';
import { DocCode } from '../../shared/doc-code';

@Component({
  selector: 'app-analytics-demo',
  imports: [FormsModule, GpAnalyticsDesigner, GpDashboardDesigner, GpAnalyticsWidget, GpBadge, GpButton, GpMessage, GpTextarea, DocCode],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="doc-section">
      <div class="doc-section-title">
        <span>&#64;generatedpixel/gp-analytics — Designer, Dashboards &amp; Standalone Widgets</span>
        <gp-badge value="Alpha • v1.4.0 Preview" severity="warning" size="sm" />
      </div>
      <div style="margin-bottom: 1rem">
        <gp-message
          severity="warning"
          text="Alpha Development: @generatedpixel/gp-analytics is included as an early alpha preview in v1.4.0. APIs, layouts, and capabilities are actively evolving and will be completed for general availability in v1.5.0."
        />
      </div>
      <p class="doc-section-desc">
        Full-stack Angular 22.3 BI suite supporting three first-class modes:
        <strong>(a) Interactive Query &amp; Widget Designer</strong> (tree-grouped tables, typed fields, type-aware
        aggregations, group-by, sort, filter → tabular output → widget creation),
        <strong>(b) Self-Service Dashboards</strong> (view or toggle Design Mode to arrange widgets &amp; cross-filter),
        and <strong>(c) Standalone Widgets</strong> placed anywhere without a grid or dashboard.
      </p>

      <div class="doc-demo-box">
        <gp-button
          label="1. Query & Widget Designer"
          [severity]="activeTab() === 'designer' ? 'primary' : 'secondary'"
          [variant]="activeTab() === 'designer' ? 'filled' : 'outlined'"
          (onClickEvent)="activeTab.set('designer')"
        />
        <gp-button
          [label]="'2. Self-Service Dashboard (' + dashboardWidgets().length + ' widgets)'"
          [severity]="activeTab() === 'dashboard' ? 'primary' : 'secondary'"
          [variant]="activeTab() === 'dashboard' ? 'filled' : 'outlined'"
          (onClickEvent)="activeTab.set('dashboard')"
        />
        <gp-button
          label="3. Standalone Widgets (No Grid)"
          [severity]="activeTab() === 'standalone' ? 'primary' : 'secondary'"
          [variant]="activeTab() === 'standalone' ? 'filled' : 'outlined'"
          (onClickEvent)="activeTab.set('standalone')"
        />
        <gp-button
          label="4. JSON Schema & Save/Load"
          [severity]="activeTab() === 'json' ? 'primary' : 'secondary'"
          [variant]="activeTab() === 'json' ? 'filled' : 'outlined'"
          (onClickEvent)="openJsonTab()"
        />
      </div>
    </div>

    <!-- MODE A: 3-COLUMN DRAG & DROP DATASET + WIDGET DESIGNER -->
    @if (activeTab() === 'designer') {
      <div class="doc-section">
        <gp-analytics-designer
          [catalog]="catalog()"
          [savedDatasets]="savedDatasets()"
          [widgetLibraries]="widgetLibraries()"
          (widgetSavedToLibrary)="onWidgetSavedToLibrary($event)"
          (datasetSaved)="onDatasetSaved($event)"
        />
      </div>
    }

    <!-- MODE B: INTERACTIVE & SELF-SERVICE DASHBOARD (PULLS FROM WIDGET LIBRARIES) -->
    @if (activeTab() === 'dashboard') {
      <div class="doc-section">
        <gp-dashboard-designer
          title="Executive BI & Operations Dashboard"
          [catalog]="catalog()"
          [widgetLibraries]="widgetLibraries()"
          [(widgetDefinitions)]="dashboardWidgets"
          [(filters)]="filters"
          [(designMode)]="designMode"
          (configExported)="lastExport.set($event)"
        />
        @if (lastExport()) {
          <div style="margin-top: 1rem">
            <doc-code [code]="lastExport()" language="json" />
          </div>
        }
      </div>
    }

    <!-- MODE C: STANDALONE WIDGETS (NO GRID / NO DASHBOARD) -->
    @if (activeTab() === 'standalone') {
      <div class="doc-section">
        <h2 class="doc-section-title">Standalone &lt;gp-analytics-widget&gt; (No Grid or Dashboard Required)</h2>
        <p class="doc-section-desc">
          Drop any KPI, Chart, Pivot, or Table widget directly into standard HTML/CSS layouts, cards, drawers, or sidebars.
        </p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-bottom: 1.5rem">
          <gp-analytics-widget [widget]="standaloneKpi" [catalog]="catalog()" />
          <gp-analytics-widget [widget]="standaloneChart" [catalog]="catalog()" />
          <gp-analytics-widget [widget]="standaloneDonut" [catalog]="catalog()" />
        </div>

        <doc-code [code]="standaloneSnippet" language="html" />
      </div>
    }

    <!-- MODE D: JSON SCHEMA & SAVE/LOAD -->
    @if (activeTab() === 'json') {
      <div class="doc-section">
        <h2 class="doc-section-title">JSON Save &amp; Load — Catalog Schema, Joins, Datasets, Widgets &amp; Dashboards</h2>
        <p class="doc-section-desc">
          Export or edit-and-reload the versioned <code>1.4.0</code> JSON for your Table/Field/Group/Join Catalog,
          Saved Datasets ({{ savedDatasets().length }}), Standalone Widgets, or full Workspace Bundle.
        </p>

        <div class="doc-demo-box">
          <gp-button label="Load Catalog Schema JSON" size="sm" variant="outlined" (onClickEvent)="showCatalogJson(false)" />
          <gp-button label="Load Catalog + Rows JSON" size="sm" variant="outlined" (onClickEvent)="showCatalogJson(true)" />
          <gp-button label="Load Full Workspace JSON" size="sm" variant="outlined" (onClickEvent)="showWorkspaceJson()" />
          <gp-button label="Apply / Import JSON" size="sm" severity="primary" (onClickEvent)="applyJsonEditor()" />
        </div>

        @if (jsonStatus()) {
          <p style="margin: 0 0 0.75rem; font-size: 0.85rem; font-weight: 600">{{ jsonStatus() }}</p>
        }

        <gp-textarea
          ariaLabel="Analytics JSON editor"
          [rows]="18"
          [fluid]="true"
          [showCounter]="false"
          [style]="{ 'font-family': 'var(--gp-font-mono, monospace)', 'font-size': '0.8rem' }"
          [ngModel]="jsonEditorText()"
          (ngModelChange)="jsonEditorText.set($event ?? '')"
        />
      </div>
    }
  `
})
export class AnalyticsDemoPage {
  protected readonly activeTab = signal<'designer' | 'dashboard' | 'standalone' | 'json'>('designer');
  protected readonly filters = signal<GpAnalyticsFilter[]>([]);
  protected readonly designMode = signal<boolean>(false);
  protected readonly lastExport = signal<string>('');
  protected readonly savedDatasets = signal<GpSavedDatasetDefinition[]>([]);
  protected readonly jsonEditorText = signal<string>('');
  protected readonly jsonStatus = signal<string>('');

  private readonly ordersTableId = generateAnalyticsId();
  private readonly subscriptionsTableId = generateAnalyticsId();
  private readonly ticketsTableId = generateAnalyticsId();
  private readonly customersTableId = generateAnalyticsId();
  private readonly ordersCustomerFieldId = generateAnalyticsId();
  private readonly subscriptionsCustomerFieldId = generateAnalyticsId();
  private readonly ticketsCustomerFieldId = generateAnalyticsId();
  private readonly customersIdFieldId = generateAnalyticsId();

  protected readonly catalog = signal<GpAnalyticsCatalog>(
    GpAnalyticsSerializer.ensureCatalogIds({
      id: generateAnalyticsId(),
      name: 'Enterprise BI Catalog',
      groups: [
        {
          id: generateAnalyticsId(),
          name: 'Sales & Finance',
          tables: [
            {
              id: this.ordersTableId,
              name: 'Orders',
              description: 'Global product sales orders with revenue, cost, and calculated profit.',
              fields: [
                { id: generateAnalyticsId(), field: 'region', label: 'Region', dataType: 'string' },
                { id: generateAnalyticsId(), field: 'product', label: 'Product', dataType: 'string' },
                { id: this.ordersCustomerFieldId, field: 'customerId', label: 'Customer ID', dataType: 'string' },
                { id: generateAnalyticsId(), field: 'quarter', label: 'Quarter', dataType: 'string' },
                { id: generateAnalyticsId(), field: 'orderDate', label: 'Order Date', dataType: 'date' },
                { id: generateAnalyticsId(), field: 'revenue', label: 'Revenue', dataType: 'currency', defaultAggregation: 'sum' },
                { id: generateAnalyticsId(), field: 'cost', label: 'Cost', dataType: 'currency', defaultAggregation: 'sum' },
                {
                  id: generateAnalyticsId(),
                  field: 'profit',
                  label: 'Net Profit',
                  dataType: 'currency',
                  formula: 'revenue - cost',
                  defaultAggregation: 'sum'
                },
                { id: generateAnalyticsId(), field: 'units', label: 'Units Sold', dataType: 'number', defaultAggregation: 'sum' }
              ],
              rows: [
                { region: 'North America', product: 'gp-ui Enterprise', customerId: 'cust-1', quarter: 'Q1', orderDate: '2026-01-15', revenue: 48000, cost: 14000, units: 120 },
                { region: 'North America', product: 'gp-grid Studio', customerId: 'cust-2', quarter: 'Q1', orderDate: '2026-02-10', revenue: 31000, cost: 10500, units: 85 },
                { region: 'North America', product: 'gp-analytics BI', customerId: 'cust-1', quarter: 'Q2', orderDate: '2026-04-22', revenue: 54000, cost: 16200, units: 110 },
                { region: 'Europe', product: 'gp-ui Enterprise', customerId: 'cust-3', quarter: 'Q1', orderDate: '2026-01-28', revenue: 41000, cost: 13200, units: 98 },
                { region: 'Europe', product: 'gp-grid Studio', customerId: 'cust-2', quarter: 'Q2', orderDate: '2026-05-04', revenue: 28500, cost: 9100, units: 72 },
                { region: 'Europe', product: 'gp-analytics BI', customerId: 'cust-3', quarter: 'Q2', orderDate: '2026-06-11', revenue: 46000, cost: 14800, units: 94 },
                { region: 'APAC', product: 'gp-ui Enterprise', customerId: 'cust-4', quarter: 'Q1', orderDate: '2026-03-03', revenue: 36000, cost: 11000, units: 88 },
                { region: 'APAC', product: 'gp-analytics BI', customerId: 'cust-4', quarter: 'Q2', orderDate: '2026-06-19', revenue: 39500, cost: 12100, units: 81 }
              ]
            },
            {
              id: this.subscriptionsTableId,
              name: 'Subscriptions',
              description: 'Recurring SaaS seat renewals and churn flags.',
              fields: [
                { id: generateAnalyticsId(), field: 'plan', label: 'Plan Tier', dataType: 'string' },
                { id: generateAnalyticsId(), field: 'region', label: 'Region', dataType: 'string' },
                { id: this.subscriptionsCustomerFieldId, field: 'customerId', label: 'Customer ID', dataType: 'string' },
                { id: generateAnalyticsId(), field: 'mrr', label: 'MRR', dataType: 'currency', defaultAggregation: 'sum' },
                { id: generateAnalyticsId(), field: 'seats', label: 'Active Seats', dataType: 'number', defaultAggregation: 'sum' },
                { id: generateAnalyticsId(), field: 'autoRenew', label: 'Auto Renew', dataType: 'boolean' }
              ],
              rows: [
                { plan: 'Enterprise', region: 'North America', customerId: 'cust-1', mrr: 18500, seats: 240, autoRenew: true },
                { plan: 'Pro', region: 'Europe', customerId: 'cust-3', mrr: 9200, seats: 145, autoRenew: true },
                { plan: 'Enterprise', region: 'APAC', customerId: 'cust-4', mrr: 14100, seats: 190, autoRenew: true },
                { plan: 'Starter', region: 'North America', customerId: 'cust-2', mrr: 3400, seats: 68, autoRenew: false }
              ]
            }
          ]
        },
        {
          id: generateAnalyticsId(),
          name: 'Customer Operations',
          tables: [
            {
              id: this.ticketsTableId,
              name: 'Support Tickets',
              description: 'Support response SLAs by priority and team.',
              fields: [
                { id: generateAnalyticsId(), field: 'priority', label: 'Priority', dataType: 'string' },
                { id: generateAnalyticsId(), field: 'team', label: 'Team', dataType: 'string' },
                { id: this.ticketsCustomerFieldId, field: 'customerId', label: 'Customer ID', dataType: 'string' },
                { id: generateAnalyticsId(), field: 'resolutionHours', label: 'Resolution (hrs)', dataType: 'number', defaultAggregation: 'avg' },
                { id: generateAnalyticsId(), field: 'csat', label: 'CSAT Score', dataType: 'percent', defaultAggregation: 'avg' }
              ],
              rows: [
                { priority: 'Critical', team: 'Platform', customerId: 'cust-1', resolutionHours: 1.5, csat: 0.96 },
                { priority: 'High', team: 'UI Core', customerId: 'cust-2', resolutionHours: 3.2, csat: 0.94 },
                { priority: 'Medium', team: 'BI & Data', customerId: 'cust-3', resolutionHours: 6.4, csat: 0.92 },
                { priority: 'Low', team: 'Docs', customerId: 'cust-4', resolutionHours: 12.0, csat: 0.98 }
              ]
            },
            {
              id: this.customersTableId,
              name: 'Customers',
              description: 'Enterprise account directory joinable to Orders via customerId.',
              fields: [
                { id: this.customersIdFieldId, field: 'id', label: 'Customer ID', dataType: 'string' },
                { id: generateAnalyticsId(), field: 'accountName', label: 'Account Name', dataType: 'string' },
                { id: generateAnalyticsId(), field: 'segment', label: 'Segment', dataType: 'string' },
                { id: generateAnalyticsId(), field: 'tier', label: 'Account Tier', dataType: 'string' }
              ],
              rows: [
                { id: 'cust-1', accountName: 'Acme Cloud Corp', segment: 'Enterprise', tier: 'Platinum' },
                { id: 'cust-2', accountName: 'Northwind Labs', segment: 'Mid-Market', tier: 'Gold' },
                { id: 'cust-3', accountName: 'EuroTech GmbH', segment: 'Enterprise', tier: 'Platinum' },
                { id: 'cust-4', accountName: 'Pacific FinServ', segment: 'Enterprise', tier: 'Gold' }
              ]
            }
          ]
        }
      ],
      relations: [
        {
          id: generateAnalyticsId(),
          name: 'Orders ↔ Customers',
          fromTableId: this.ordersTableId,
          fromField: 'customerId',
          fromFieldId: this.ordersCustomerFieldId,
          toTableId: this.customersTableId,
          toField: 'id',
          toFieldId: this.customersIdFieldId,
          joinType: 'left',
          cardinality: 'many-to-one',
          bidirectional: true
        },
        {
          id: generateAnalyticsId(),
          name: 'Customers ↔ Subscriptions',
          fromTableId: this.customersTableId,
          fromField: 'id',
          fromFieldId: this.customersIdFieldId,
          toTableId: this.subscriptionsTableId,
          toField: 'customerId',
          toFieldId: this.subscriptionsCustomerFieldId,
          joinType: 'left',
          cardinality: 'one-to-many',
          bidirectional: true
        },
        {
          id: generateAnalyticsId(),
          name: 'Customers ↔ Support Tickets',
          fromTableId: this.customersTableId,
          fromField: 'id',
          fromFieldId: this.customersIdFieldId,
          toTableId: this.ticketsTableId,
          toField: 'customerId',
          toFieldId: this.ticketsCustomerFieldId,
          joinType: 'left',
          cardinality: 'one-to-many',
          bidirectional: true
        }
      ]
    })
  );

  protected readonly dashboardWidgets = signal<GpAnalyticsWidgetDefinition[]>([
    {
      id: generateAnalyticsId(),
      title: 'Total Revenue',
      kind: 'kpi',
      tableId: this.ordersTableId,
      dimensionField: 'region',
      measureField: 'revenue',
      aggregation: 'sum',
      colSpan: 1
    },
    {
      id: generateAnalyticsId(),
      title: 'Net Profit (Formula: revenue - cost)',
      kind: 'kpi',
      tableId: this.ordersTableId,
      dimensionField: 'region',
      measureField: 'profit',
      aggregation: 'sum',
      colSpan: 1
    },
    {
      id: generateAnalyticsId(),
      title: 'Revenue by Product (Click to Cross-Filter)',
      kind: 'bar',
      tableId: this.ordersTableId,
      dimensionField: 'product',
      measureField: 'revenue',
      aggregation: 'sum',
      colSpan: 1
    },
    {
      id: generateAnalyticsId(),
      title: 'Profit Share by Region',
      kind: 'donut',
      tableId: this.ordersTableId,
      dimensionField: 'region',
      measureField: 'profit',
      aggregation: 'sum',
      colSpan: 1
    },
    {
      id: generateAnalyticsId(),
      title: 'Region × Product Profit Pivot Matrix',
      kind: 'pivot',
      tableId: this.ordersTableId,
      dimensionField: 'region',
      columnField: 'product',
      measureField: 'profit',
      aggregation: 'sum',
      colSpan: 2
    }
  ]);

  protected readonly standaloneKpi: GpAnalyticsWidgetDefinition = {
    id: generateAnalyticsId(),
    title: 'Active MRR (Subscriptions)',
    kind: 'kpi',
    tableId: this.subscriptionsTableId,
    dimensionField: 'plan',
    measureField: 'mrr',
    aggregation: 'sum'
  };

  protected readonly standaloneChart: GpAnalyticsWidgetDefinition = {
    id: generateAnalyticsId(),
    title: 'Avg Resolution Hours by Priority',
    kind: 'horizontal-bar',
    tableId: this.ticketsTableId,
    dimensionField: 'priority',
    measureField: 'resolutionHours',
    aggregation: 'avg'
  };

  protected readonly standaloneDonut: GpAnalyticsWidgetDefinition = {
    id: generateAnalyticsId(),
    title: 'Revenue by Region',
    kind: 'donut',
    tableId: this.ordersTableId,
    dimensionField: 'region',
    measureField: 'revenue',
    aggregation: 'sum'
  };

  protected readonly widgetLibraries = signal<GpAnalyticsWidgetLibrary[]>([
    {
      id: generateAnalyticsId(),
      name: 'Executive Sales Library',
      description: 'Reusable revenue, profit, and regional BI widgets.',
      widgets: [
        {
          id: generateAnalyticsId(),
          title: 'Total Revenue KPI',
          kind: 'kpi',
          tableId: this.ordersTableId,
          dimensionField: 'region',
          measureField: 'revenue',
          aggregation: 'sum'
        },
        {
          id: generateAnalyticsId(),
          title: 'Revenue by Product (Bar)',
          kind: 'bar',
          tableId: this.ordersTableId,
          dimensionField: 'product',
          measureField: 'revenue',
          aggregation: 'sum'
        },
        {
          id: generateAnalyticsId(),
          title: 'Profit Share by Region (Donut)',
          kind: 'donut',
          tableId: this.ordersTableId,
          dimensionField: 'region',
          measureField: 'profit',
          aggregation: 'sum'
        }
      ]
    },
    {
      id: generateAnalyticsId(),
      name: 'Operations & SaaS Library',
      description: 'Subscription MRR and support SLA widgets.',
      widgets: [
        {
          id: generateAnalyticsId(),
          title: 'Active MRR (Subscriptions)',
          kind: 'kpi',
          tableId: this.subscriptionsTableId,
          dimensionField: 'plan',
          measureField: 'mrr',
          aggregation: 'sum'
        },
        {
          id: generateAnalyticsId(),
          title: 'Avg Resolution Hours by Priority',
          kind: 'horizontal-bar',
          tableId: this.ticketsTableId,
          dimensionField: 'priority',
          measureField: 'resolutionHours',
          aggregation: 'avg'
        }
      ]
    }
  ]);

  protected readonly standaloneSnippet = `<!-- Place any BI widget standalone without a grid or dashboard -->
<gp-analytics-widget
  [catalog]="catalog"
  [widget]="{
    id: 'sa-kpi',
    title: 'Active MRR',
    kind: 'kpi',
    tableId: 'subscriptions',
    dimensionField: 'plan',
    measureField: 'mrr',
    aggregation: 'sum'
  }"
/>`;

  protected onWidgetSavedToLibrary(event: { libraryId: string; widget: GpAnalyticsWidgetDefinition }): void {
    this.widgetLibraries.update((libs) =>
      libs.map((lib) =>
        lib.id === event.libraryId ? { ...lib, widgets: [...lib.widgets, event.widget] } : lib
      )
    );
    this.dashboardWidgets.update((list) => [...list, { ...event.widget, id: generateAnalyticsId() }]);
    this.activeTab.set('dashboard');
    this.designMode.set(true);
  }

  protected onDatasetSaved(dataset: GpSavedDatasetDefinition): void {
    this.savedDatasets.update((list) => [...list, dataset]);
    this.jsonStatus.set(`Saved dataset "${dataset.name}" (${this.savedDatasets().length} saved).`);
  }

  protected openJsonTab(): void {
    this.activeTab.set('json');
    if (!this.jsonEditorText()) {
      this.showCatalogJson(false);
    }
  }

  protected showCatalogJson(includeRows: boolean): void {
    this.jsonEditorText.set(GpAnalyticsSerializer.exportCatalogJson(this.catalog(), { includeRows }));
    this.jsonStatus.set(includeRows ? 'Showing full Catalog + Rows JSON.' : 'Showing Catalog Schema (Tables, Fields, Groups & Links) JSON.');
  }

  protected showWorkspaceJson(): void {
    this.jsonEditorText.set(
      GpAnalyticsSerializer.exportWorkspaceJson({
        catalog: this.catalog(),
        datasets: this.savedDatasets(),
        widgets: this.dashboardWidgets(),
        widgetLibraries: this.widgetLibraries(),
        dashboards: [
          {
            id: generateAnalyticsId(),
            name: 'Executive BI & Operations Dashboard',
            catalogId: this.catalog().id,
            widgets: this.dashboardWidgets(),
            filters: this.filters()
          }
        ]
      })
    );
    this.jsonStatus.set('Showing full Workspace Bundle JSON (Catalog + Datasets + Widgets + Dashboards).');
  }

  protected applyJsonEditor(): void {
    try {
      const raw = this.jsonEditorText();
      const parsed = JSON.parse(raw);
      if (parsed?.kind === 'gp-analytics-workspace') {
        const ws = GpAnalyticsSerializer.importWorkspaceJson(raw);
        this.catalog.set(ws.catalog);
        this.savedDatasets.set(ws.datasets);
        if (ws.dashboards[0]?.widgets) {
          this.dashboardWidgets.set(ws.dashboards[0].widgets);
        }
        this.jsonStatus.set(`✅ Imported Workspace JSON (${ws.datasets.length} datasets, ${ws.widgets.length} widgets).`);
      } else if (parsed?.kind === 'gp-analytics-catalog') {
        const { catalog } = GpAnalyticsSerializer.importCatalogJson(raw);
        this.catalog.set(catalog);
        this.jsonStatus.set(`✅ Imported & validated Catalog JSON "${catalog.name}".`);
      } else if (parsed?.kind === 'gp-analytics-dashboard') {
        const dash = GpAnalyticsSerializer.importDashboardJson(raw);
        this.dashboardWidgets.set(dash.widgets);
        this.jsonStatus.set(`✅ Imported Dashboard JSON "${dash.name}" (${dash.widgets.length} widgets).`);
      } else if (parsed?.kind === 'gp-analytics-dataset') {
        const ds = GpAnalyticsSerializer.importDatasetJson(raw);
        this.savedDatasets.update((list) => [...list, ds]);
        this.jsonStatus.set(`✅ Imported Dataset JSON "${ds.name}".`);
      } else if (parsed?.kind === 'gp-analytics-widget') {
        const w = GpAnalyticsSerializer.importWidgetJson(raw);
        this.dashboardWidgets.update((list) => [...list, w]);
        this.jsonStatus.set(`✅ Imported Widget JSON "${w.title}" and added to dashboard.`);
      } else {
        this.jsonStatus.set('Unrecognized JSON envelope kind.');
      }
    } catch (err: any) {
      this.jsonStatus.set(`❌ Validation error: ${err?.message || err}`);
    }
  }
}

import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import {
  GpAnalyticsCatalog,
  GpAnalyticsDesigner,
  GpAnalyticsFilter,
  GpAnalyticsWidget,
  GpAnalyticsWidgetDefinition,
  GpDashboardDesigner
} from '@generatedpixel/gp-analytics';
import { GpBadge, GpButton } from 'gp-ui';
import { DocCode } from '../../shared/doc-code';

@Component({
  selector: 'app-analytics-demo',
  imports: [GpAnalyticsDesigner, GpDashboardDesigner, GpAnalyticsWidget, GpBadge, GpButton, DocCode],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="doc-section">
      <div class="doc-section-title">
        <span>&#64;generatedpixel/gp-analytics — Designer, Dashboards &amp; Standalone Widgets</span>
        <gp-badge value="GA v1.4.0" severity="success" size="sm" />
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
      </div>
    </div>

    <!-- MODE A: QUERY & WIDGET DESIGNER -->
    @if (activeTab() === 'designer') {
      <div class="doc-section">
        <gp-analytics-designer [catalog]="catalog" (widgetCreated)="onWidgetCreated($event)" />
      </div>
    }

    <!-- MODE B: INTERACTIVE & SELF-SERVICE DASHBOARD -->
    @if (activeTab() === 'dashboard') {
      <div class="doc-section">
        <gp-dashboard-designer
          title="Executive BI & Operations Dashboard"
          [catalog]="catalog"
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
          <gp-analytics-widget [widget]="standaloneKpi" [catalog]="catalog" />
          <gp-analytics-widget [widget]="standaloneChart" [catalog]="catalog" />
          <gp-analytics-widget [widget]="standaloneDonut" [catalog]="catalog" />
        </div>

        <doc-code [code]="standaloneSnippet" language="html" />
      </div>
    }
  `
})
export class AnalyticsDemoPage {
  protected readonly activeTab = signal<'designer' | 'dashboard' | 'standalone'>('designer');
  protected readonly filters = signal<GpAnalyticsFilter[]>([]);
  protected readonly designMode = signal<boolean>(false);
  protected readonly lastExport = signal<string>('');

  protected readonly catalog: GpAnalyticsCatalog = {
    id: 'enterprise-bi',
    name: 'Enterprise BI Catalog',
    groups: [
      {
        id: 'sales-finance',
        name: 'Sales & Finance',
        tables: [
          {
            id: 'orders',
            name: 'Orders',
            description: 'Global product sales orders with revenue, cost, and calculated profit.',
            fields: [
              { field: 'region', label: 'Region', dataType: 'string' },
              { field: 'product', label: 'Product', dataType: 'string' },
              { field: 'customerId', label: 'Customer ID', dataType: 'string' },
              { field: 'quarter', label: 'Quarter', dataType: 'string' },
              { field: 'orderDate', label: 'Order Date', dataType: 'date' },
              { field: 'revenue', label: 'Revenue', dataType: 'currency', defaultAggregation: 'sum' },
              { field: 'cost', label: 'Cost', dataType: 'currency', defaultAggregation: 'sum' },
              {
                field: 'profit',
                label: 'Net Profit',
                dataType: 'currency',
                formula: 'revenue - cost',
                defaultAggregation: 'sum'
              },
              { field: 'units', label: 'Units Sold', dataType: 'number', defaultAggregation: 'sum' }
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
            id: 'subscriptions',
            name: 'Subscriptions',
            description: 'Recurring SaaS seat renewals and churn flags.',
            fields: [
              { field: 'plan', label: 'Plan Tier', dataType: 'string' },
              { field: 'region', label: 'Region', dataType: 'string' },
              { field: 'mrr', label: 'MRR', dataType: 'currency', defaultAggregation: 'sum' },
              { field: 'seats', label: 'Active Seats', dataType: 'number', defaultAggregation: 'sum' },
              { field: 'autoRenew', label: 'Auto Renew', dataType: 'boolean' }
            ],
            rows: [
              { plan: 'Enterprise', region: 'North America', mrr: 18500, seats: 240, autoRenew: true },
              { plan: 'Pro', region: 'Europe', mrr: 9200, seats: 145, autoRenew: true },
              { plan: 'Enterprise', region: 'APAC', mrr: 14100, seats: 190, autoRenew: true },
              { plan: 'Starter', region: 'North America', mrr: 3400, seats: 68, autoRenew: false }
            ]
          }
        ]
      },
      {
        id: 'customer-ops',
        name: 'Customer Operations',
        tables: [
          {
            id: 'support-tickets',
            name: 'Support Tickets',
            description: 'Support response SLAs by priority and team.',
            fields: [
              { field: 'priority', label: 'Priority', dataType: 'string' },
              { field: 'team', label: 'Team', dataType: 'string' },
              { field: 'resolutionHours', label: 'Resolution (hrs)', dataType: 'number', defaultAggregation: 'avg' },
              { field: 'csat', label: 'CSAT Score', dataType: 'percent', defaultAggregation: 'avg' }
            ],
            rows: [
              { priority: 'Critical', team: 'Platform', resolutionHours: 1.5, csat: 0.96 },
              { priority: 'High', team: 'UI Core', resolutionHours: 3.2, csat: 0.94 },
              { priority: 'Medium', team: 'BI & Data', resolutionHours: 6.4, csat: 0.92 },
              { priority: 'Low', team: 'Docs', resolutionHours: 12.0, csat: 0.98 }
            ]
          },
          {
            id: 'customers',
            name: 'Customers',
            description: 'Enterprise account directory joinable to Orders via customerId.',
            fields: [
              { field: 'id', label: 'Customer ID', dataType: 'string' },
              { field: 'accountName', label: 'Account Name', dataType: 'string' },
              { field: 'segment', label: 'Segment', dataType: 'string' },
              { field: 'tier', label: 'Account Tier', dataType: 'string' }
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
        id: 'orders-to-customers',
        name: 'Customers (LEFT JOIN)',
        fromTableId: 'orders',
        fromField: 'customerId',
        toTableId: 'customers',
        toField: 'id',
        joinType: 'left'
      }
    ]
  };

  protected readonly dashboardWidgets = signal<GpAnalyticsWidgetDefinition[]>([
    {
      id: 'dash-kpi-rev',
      title: 'Total Revenue',
      kind: 'kpi',
      tableId: 'orders',
      dimensionField: 'region',
      measureField: 'revenue',
      aggregation: 'sum',
      colSpan: 1
    },
    {
      id: 'dash-kpi-profit',
      title: 'Net Profit (Formula: revenue - cost)',
      kind: 'kpi',
      tableId: 'orders',
      dimensionField: 'region',
      measureField: 'profit',
      aggregation: 'sum',
      colSpan: 1
    },
    {
      id: 'dash-bar-product',
      title: 'Revenue by Product (Click to Cross-Filter)',
      kind: 'bar',
      tableId: 'orders',
      dimensionField: 'product',
      measureField: 'revenue',
      aggregation: 'sum',
      colSpan: 1
    },
    {
      id: 'dash-donut-region',
      title: 'Profit Share by Region',
      kind: 'donut',
      tableId: 'orders',
      dimensionField: 'region',
      measureField: 'profit',
      aggregation: 'sum',
      colSpan: 1
    },
    {
      id: 'dash-pivot',
      title: 'Region × Product Profit Pivot Matrix',
      kind: 'pivot',
      tableId: 'orders',
      dimensionField: 'region',
      columnField: 'product',
      measureField: 'profit',
      aggregation: 'sum',
      colSpan: 2
    }
  ]);

  protected readonly standaloneKpi: GpAnalyticsWidgetDefinition = {
    id: 'sa-kpi',
    title: 'Active MRR (Subscriptions)',
    kind: 'kpi',
    tableId: 'subscriptions',
    dimensionField: 'plan',
    measureField: 'mrr',
    aggregation: 'sum'
  };

  protected readonly standaloneChart: GpAnalyticsWidgetDefinition = {
    id: 'sa-chart',
    title: 'Avg Resolution Hours by Priority',
    kind: 'horizontal-bar',
    tableId: 'support-tickets',
    dimensionField: 'priority',
    measureField: 'resolutionHours',
    aggregation: 'avg'
  };

  protected readonly standaloneDonut: GpAnalyticsWidgetDefinition = {
    id: 'sa-donut',
    title: 'Revenue by Region',
    kind: 'donut',
    tableId: 'orders',
    dimensionField: 'region',
    measureField: 'revenue',
    aggregation: 'sum'
  };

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

  protected onWidgetCreated(widget: GpAnalyticsWidgetDefinition): void {
    this.dashboardWidgets.update((list) => [...list, widget]);
    this.activeTab.set('dashboard');
    this.designMode.set(true);
  }
}

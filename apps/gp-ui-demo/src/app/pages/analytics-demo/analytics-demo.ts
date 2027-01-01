import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { GpButton, GpTag } from 'gp-ui';
import { GpPivotGrid, GpAnalyticsFilter, GpPivotConfig } from '@generatedpixel/gp-analytics';

@Component({
  selector: 'app-analytics-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GpButton, GpTag, GpPivotGrid],
  template: `
    <div class="doc-page">
      <header class="doc-hero">
        <div class="doc-hero__badges">
          <gp-tag value="@generatedpixel/gp-analytics" severity="primary" />
          <gp-tag value="v1.3.0" severity="success" />
          <gp-tag value="BI & Reporting" severity="info" />
        </div>
        <h1>BI, Reporting &amp; Pivot Grid</h1>
        <p>
          Re-architected modular BI &amp; Reporting suite built on <code>gp-ui</code>, <code>gp-grid</code>, and
          <code>gp-rules</code> (<code>GpExpressionEvaluator</code>) with zero duplicated infrastructure.
        </p>
      </header>

      <section class="doc-card" style="padding: 1.25rem; border: 1px solid var(--gp-color-border); border-radius: var(--gp-radius-lg); background: var(--gp-color-surface); margin-bottom: 1.5rem;">
        <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
            <strong>Region Filter:</strong>
            @for (region of regions; track region) {
              <gp-button
                [label]="region"
                size="sm"
                [severity]="selectedRegion() === region ? 'primary' : 'secondary'"
                [outlined]="selectedRegion() !== region"
                (onClickEvent)="selectedRegion.set(region)"
              />
            }
          </div>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
            <strong>Measure:</strong>
            <gp-button
              label="Revenue (Sum)"
              size="sm"
              [severity]="measureMode() === 'revenue' ? 'primary' : 'secondary'"
              [outlined]="measureMode() !== 'revenue'"
              (onClickEvent)="measureMode.set('revenue')"
            />
            <gp-button
              label="Profit (Formula: revenue - cost)"
              size="sm"
              [severity]="measureMode() === 'profit' ? 'primary' : 'secondary'"
              [outlined]="measureMode() !== 'profit'"
              (onClickEvent)="measureMode.set('profit')"
            />
          </div>
        </div>

        <gp-pivot-grid
          title="Regional Quarterly Performance"
          [rows]="salesRows"
          [config]="pivotConfig()"
          [filters]="activeFilters()"
        />
      </section>
    </div>
  `
})
export class AnalyticsDemoPage {
  protected readonly regions = ['All', 'North', 'South', 'West'];
  protected readonly selectedRegion = signal<string>('All');
  protected readonly measureMode = signal<'revenue' | 'profit'>('revenue');

  protected readonly salesRows = [
    { region: 'North', quarter: 'Q1', revenue: 124000, cost: 72000 },
    { region: 'North', quarter: 'Q2', revenue: 148000, cost: 81000 },
    { region: 'North', quarter: 'Q3', revenue: 162000, cost: 88000 },
    { region: 'South', quarter: 'Q1', revenue: 98000, cost: 59000 },
    { region: 'South', quarter: 'Q2', revenue: 131000, cost: 74000 },
    { region: 'South', quarter: 'Q3', revenue: 155000, cost: 82000 },
    { region: 'West', quarter: 'Q1', revenue: 185000, cost: 101000 },
    { region: 'West', quarter: 'Q2', revenue: 210000, cost: 112000 },
    { region: 'West', quarter: 'Q3', revenue: 238000, cost: 125000 }
  ];

  protected readonly activeFilters = computed<GpAnalyticsFilter[]>(() => {
    const r = this.selectedRegion();
    return r === 'All' ? [] : [{ field: 'region', operator: 'eq', value: r }];
  });

  protected readonly pivotConfig = computed<GpPivotConfig>(() => {
    if (this.measureMode() === 'profit') {
      return {
        rowField: 'region',
        columnField: 'quarter',
        measure: {
          field: 'profit',
          label: 'Profit',
          aggregation: 'sum',
          formula: 'revenue - cost',
          format: 'currency'
        }
      };
    }
    return {
      rowField: 'region',
      columnField: 'quarter',
      measure: {
        field: 'revenue',
        label: 'Revenue',
        aggregation: 'sum',
        format: 'currency'
      }
    };
  });
}

import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  input,
  output,
  signal,
  computed,
  effect
} from '@angular/core';
import {
  GpAggregationType,
  GpAnalyticsCatalog,
  GpAnalyticsField,
  GpAnalyticsFilter,
  GpAnalyticsQuery,
  GpAnalyticsTable,
  GpAnalyticsTableGroup,
  GpAnalyticsWidgetDefinition,
  GpAnalyticsWidgetKind,
  GpQuerySelectedField,
  GpSavedDatasetDefinition,
  GpTabularQueryResult,
  getAllowedAggregationsForType
} from '../../models/analytics.models';
import { GpAnalyticsEngine } from '../../engine/analytics-engine';
import { GpAnalyticsSerializer } from '../../engine/analytics-serializer';
import { GpAnalyticsWidget } from '../analytics-widget/analytics-widget';

/**
 * Interactive BI Query & Widget Designer (`<gp-analytics-designer>`).
 * - Left pane: Hierarchical Table Group Tree with typed selectable fields.
 * - Center pane: Query Builder (type-aware aggregations, group by, sort, filter, limit) -> Live Tabular Output.
 * - Right/Bottom pane: Widget Authoring Studio (KPI, Bar, Horizontal Bar, Line, Donut, Table, Pivot) with live preview.
 */
@Component({
  selector: 'gp-analytics-designer',
  imports: [GpAnalyticsWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="gp-analytics-designer" role="region" aria-label="BI Query and Widget Designer">
      <!-- LEFT PANE: Table Group Tree & Selectable Typed Fields -->
      <aside class="gp-analytics-designer__sidebar" aria-label="Data catalog schema tree">
        <div class="gp-analytics-designer__pane-title">Data Catalog ({{ allTables().length }} Tables)</div>

        @for (group of catalog().groups || []; track group.id) {
          <div class="gp-analytics-tree-group">
            <button
              type="button"
              class="gp-analytics-tree-group__toggle"
              [attr.aria-expanded]="isGroupExpanded(group)"
              (click)="toggleGroup(group.id)"
            >
              <span>{{ isGroupExpanded(group) ? '▾' : '▸' }}</span>
              <strong>{{ group.name }}</strong>
            </button>

            @if (isGroupExpanded(group)) {
              <div class="gp-analytics-tree-group__body">
                @for (tbl of group.tables || []; track tbl.id) {
                  <div class="gp-analytics-tree-table">
                    <button
                      type="button"
                      class="gp-analytics-tree-table__btn"
                      [class.gp-analytics-tree-table__btn--active]="selectedTableId() === tbl.id"
                      [attr.aria-pressed]="selectedTableId() === tbl.id"
                      (click)="selectTable(tbl.id)"
                    >
                      <span>⊞ {{ tbl.name }}</span>
                      <span class="gp-analytics-tree-table__count">{{ tbl.rows.length }}</span>
                    </button>

                    @if (selectedTableId() === tbl.id && activeTable(); as resolvedTbl) {
                      <div class="gp-analytics-tree-fields">
                        @for (f of resolvedTbl.fields; track f.field) {
                          <label class="gp-analytics-tree-field" [title]="f.description || f.label">
                            <input
                              type="checkbox"
                              [checked]="isFieldSelected(f.field)"
                              (change)="toggleField(f)"
                            />
                            <span class="gp-analytics-tree-field__name">{{ f.label }}</span>
                            <span class="gp-analytics-type-badge gp-analytics-type-badge--{{ f.dataType }}">
                              {{ typeLabel(f.dataType) }}
                            </span>
                          </label>
                        }
                      </div>
                    }
                  </div>
                }

                @for (child of group.children || []; track child.id) {
                  <div class="gp-analytics-tree-subgroup">
                    <div class="gp-analytics-tree-subgroup__title">{{ child.name }}</div>
                    @for (tbl of child.tables || []; track tbl.id) {
                      <button
                        type="button"
                        class="gp-analytics-tree-table__btn"
                        [class.gp-analytics-tree-table__btn--active]="selectedTableId() === tbl.id"
                        (click)="selectTable(tbl.id)"
                      >
                        <span>⊞ {{ tbl.name }}</span>
                        <span class="gp-analytics-tree-table__count">{{ tbl.rows.length }}</span>
                      </button>
                    }
                  </div>
                }
              </div>
            }
          </div>
        }

        @for (tbl of catalog().tables || []; track tbl.id) {
          <div class="gp-analytics-tree-table">
            <button
              type="button"
              class="gp-analytics-tree-table__btn"
              [class.gp-analytics-tree-table__btn--active]="selectedTableId() === tbl.id"
              (click)="selectTable(tbl.id)"
            >
              <span>⊞ {{ tbl.name }}</span>
              <span class="gp-analytics-tree-table__count">{{ tbl.rows.length }}</span>
            </button>
          </div>
        }
      </aside>

      <!-- MAIN AREA: Query Controls + Tabular Dataset Output + Widget Builder -->
      <div class="gp-analytics-designer__main">
        @if (activeTable(); as tbl) {
          <!-- QUERY BUILDER CARD -->
          <section class="gp-analytics-card" aria-label="Dataset query builder">
            <div class="gp-analytics-card__head">
              <div>
                <h3 class="gp-analytics-card__title">Dataset Query — {{ tbl.name }}</h3>
                <span class="gp-analytics-card__sub">
                  Select fields from the tree, configure type-aware aggregations, group by, sort, and filter.
                </span>
              </div>
              <div class="gp-analytics-inline-row">
                <button type="button" class="gp-analytics-btn" (click)="saveCurrentDataset()">Save Dataset</button>
                <button type="button" class="gp-analytics-btn" (click)="exportTabularCsv()">Export CSV</button>
              </div>
            </div>

            <!-- Related Tables (Multi-Table Joins) -->
            @if (availableRelations().length > 0) {
              <div class="gp-analytics-query-section">
                <span class="gp-analytics-section-label">Join Related Tables</span>
                <div class="gp-analytics-pill-list">
                  @for (rel of availableRelations(); track rel.id) {
                    <button
                      type="button"
                      class="gp-analytics-pill"
                      [class.gp-analytics-pill--active]="activeJoinIds().includes(rel.id)"
                      [attr.aria-pressed]="activeJoinIds().includes(rel.id)"
                      (click)="toggleJoin(rel.id)"
                    >
                      🔗 {{ rel.name || (rel.toTableId + ' (' + (rel.joinType || 'left').toUpperCase() + ')') }}
                    </button>
                  }
                </div>
              </div>
            }

            <!-- Selected Fields & Type-Aware Aggregations -->
            <div class="gp-analytics-query-section">
              <span class="gp-analytics-section-label">Selected Fields &amp; Aggregations</span>
              <div class="gp-analytics-field-chips">
                @for (sf of selectedFields(); track sf.field) {
                  <div class="gp-analytics-field-chip">
                    <span class="gp-analytics-field-chip__name">{{ sf.label || sf.field }}</span>
                    <select
                      class="gp-analytics-select"
                      [attr.aria-label]="'Aggregation for ' + (sf.label || sf.field)"
                      [value]="sf.aggregation || 'none'"
                      (change)="setFieldAggregation(sf.field, $any($event.target).value)"
                    >
                      @for (agg of getAllowedAggs(sf.field); track agg) {
                        <option [value]="agg">{{ agg === 'none' ? 'Raw' : agg }}</option>
                      }
                    </select>
                  </div>
                }
              </div>
            </div>

            <!-- Group By + Sort + Limit -->
            <div class="gp-analytics-query-row">
              <div class="gp-analytics-query-group">
                <span class="gp-analytics-section-label">Group By</span>
                <div class="gp-analytics-pill-list">
                  @for (f of groupableFields(); track f.field) {
                    <button
                      type="button"
                      class="gp-analytics-pill"
                      [class.gp-analytics-pill--active]="groupBy().includes(f.field)"
                      [attr.aria-pressed]="groupBy().includes(f.field)"
                      (click)="toggleGroupBy(f.field)"
                    >
                      {{ f.label }}
                    </button>
                  }
                </div>
              </div>

              <div class="gp-analytics-query-group">
                <label class="gp-analytics-section-label" for="gp-designer-sort">Sort By</label>
                <div class="gp-analytics-inline-row">
                  <select
                    id="gp-designer-sort"
                    class="gp-analytics-select"
                    [value]="sortField()"
                    (change)="sortField.set($any($event.target).value)"
                  >
                    <option value="">None</option>
                    @for (col of tabularResult().columns; track col.field) {
                      <option [value]="col.field">{{ col.label }}</option>
                    }
                  </select>
                  <button
                    type="button"
                    class="gp-analytics-btn"
                    [disabled]="!sortField()"
                    (click)="sortDirection.set(sortDirection() === 'asc' ? 'desc' : 'asc')"
                  >
                    {{ sortDirection().toUpperCase() }}
                  </button>
                </div>
              </div>

              <div class="gp-analytics-query-group">
                <label class="gp-analytics-section-label" for="gp-designer-limit">Row Limit</label>
                <input
                  id="gp-designer-limit"
                  type="number"
                  min="0"
                  max="1000"
                  class="gp-analytics-input gp-analytics-input--sm"
                  [value]="rowLimit()"
                  (input)="rowLimit.set(+$any($event.target).value || 0)"
                />
              </div>
            </div>

            <!-- Filter Builder -->
            <div class="gp-analytics-query-section">
              <span class="gp-analytics-section-label">Filters</span>
              <div class="gp-analytics-inline-row">
                <select
                  class="gp-analytics-select"
                  aria-label="Filter field"
                  [value]="draftFilterField()"
                  (change)="draftFilterField.set($any($event.target).value)"
                >
                  @for (f of tbl.fields; track f.field) {
                    <option [value]="f.field">{{ f.label }}</option>
                  }
                </select>
                <select
                  class="gp-analytics-select"
                  aria-label="Filter operator"
                  [value]="draftFilterOp()"
                  (change)="draftFilterOp.set($any($event.target).value)"
                >
                  <option value="eq">Equals</option>
                  <option value="neq">Not Equals</option>
                  <option value="contains">Contains</option>
                  <option value="gt">&gt;</option>
                  <option value="gte">&gt;=</option>
                  <option value="lt">&lt;</option>
                  <option value="lte">&lt;=</option>
                </select>
                <input
                  type="text"
                  class="gp-analytics-input"
                  placeholder="Value..."
                  aria-label="Filter value"
                  [value]="draftFilterValue()"
                  (input)="draftFilterValue.set($any($event.target).value)"
                />
                <button type="button" class="gp-analytics-btn" (click)="addFilter()">Add Filter</button>
              </div>
              @if (filters().length > 0) {
                <div class="gp-analytics-pill-list" style="margin-top: 0.45rem">
                  @for (fl of filters(); track $index) {
                    <button
                      type="button"
                      class="gp-analytics-pill gp-analytics-pill--active"
                      (click)="removeFilter($index)"
                      [attr.aria-label]="'Remove filter ' + fl.field"
                    >
                      {{ fl.field }} {{ fl.operator }} {{ fl.value }} ×
                    </button>
                  }
                </div>
              }
            </div>

            <!-- LIVE TABULAR DATASET OUTPUT -->
            <div class="gp-analytics-tabular-wrap">
              <div class="gp-analytics-tabular-meta">
                Tabular Output: <strong>{{ tabularResult().rows.length }}</strong> of {{ tabularResult().totalRows }} rows
              </div>
              <div class="gp-analytics-tabular-scroll">
                <table class="gp-analytics-tabular-table">
                  <thead>
                    <tr>
                      @for (col of tabularResult().columns; track col.field) {
                        <th scope="col">
                          {{ col.label }}
                          @if (col.aggregation && col.aggregation !== 'none') {
                            <span class="gp-analytics-agg-tag">({{ col.aggregation }})</span>
                          }
                        </th>
                      }
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of tabularResult().rows; track $index) {
                      <tr>
                        @for (col of tabularResult().columns; track col.field) {
                          <td>{{ formatCell(row[col.field], col.dataType) }}</td>
                        }
                      </tr>
                    } @empty {
                      <tr>
                        <td [attr.colspan]="tabularResult().columns.length || 1" class="gp-analytics-empty-cell">
                          No rows match the current filters.
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <!-- WIDGET CREATOR FROM CHOSEN DATASET -->
          <section class="gp-analytics-card" aria-label="Create widget from dataset">
            <div class="gp-analytics-card__head">
              <div>
                <h3 class="gp-analytics-card__title">Create Widget from This Dataset</h3>
                <span class="gp-analytics-card__sub">
                  Turn the active dataset into a KPI, Chart, Pivot, or Table widget — then place it on a dashboard or use it standalone.
                </span>
              </div>
              <button type="button" class="gp-analytics-btn gp-analytics-btn--primary" (click)="emitWidget()">
                + Add Widget to Dashboard
              </button>
            </div>

            <div class="gp-analytics-widget-form">
              <div class="gp-analytics-query-group">
                <label class="gp-analytics-section-label" for="gp-w-title">Widget Title</label>
                <input
                  id="gp-w-title"
                  type="text"
                  class="gp-analytics-input"
                  [value]="widgetTitle()"
                  (input)="widgetTitle.set($any($event.target).value)"
                />
              </div>

              <div class="gp-analytics-query-group">
                <label class="gp-analytics-section-label" for="gp-w-kind">Visualization</label>
                <select
                  id="gp-w-kind"
                  class="gp-analytics-select"
                  [value]="widgetKind()"
                  (change)="widgetKind.set($any($event.target).value)"
                >
                  <option value="kpi">KPI Metric Card</option>
                  <option value="bar">Bar Chart</option>
                  <option value="horizontal-bar">Horizontal Bar Chart</option>
                  <option value="line">Line Chart</option>
                  <option value="donut">Donut Chart</option>
                  <option value="pivot">Pivot Matrix</option>
                  <option value="table">Tabular Report</option>
                </select>
              </div>

              @if (widgetKind() !== 'table') {
                <div class="gp-analytics-query-group">
                  <label class="gp-analytics-section-label" for="gp-w-dim">Dimension / Category</label>
                  <select
                    id="gp-w-dim"
                    class="gp-analytics-select"
                    [value]="widgetDimension()"
                    (change)="widgetDimension.set($any($event.target).value)"
                  >
                    @for (f of tbl.fields; track f.field) {
                      <option [value]="f.field">{{ f.label }}</option>
                    }
                  </select>
                </div>

                @if (widgetKind() === 'pivot') {
                  <div class="gp-analytics-query-group">
                    <label class="gp-analytics-section-label" for="gp-w-col">Pivot Column</label>
                    <select
                      id="gp-w-col"
                      class="gp-analytics-select"
                      [value]="widgetColumnField()"
                      (change)="widgetColumnField.set($any($event.target).value)"
                    >
                      @for (f of tbl.fields; track f.field) {
                        <option [value]="f.field">{{ f.label }}</option>
                      }
                    </select>
                  </div>
                }

                <div class="gp-analytics-query-group">
                  <label class="gp-analytics-section-label" for="gp-w-measure">Measure</label>
                  <select
                    id="gp-w-measure"
                    class="gp-analytics-select"
                    [value]="widgetMeasure()"
                    (change)="widgetMeasure.set($any($event.target).value)"
                  >
                    @for (f of tbl.fields; track f.field) {
                      <option [value]="f.field">{{ f.label }} ({{ typeLabel(f.dataType) }})</option>
                    }
                  </select>
                </div>

                <div class="gp-analytics-query-group">
                  <label class="gp-analytics-section-label" for="gp-w-agg">Aggregation</label>
                  <select
                    id="gp-w-agg"
                    class="gp-analytics-select"
                    [value]="widgetAggregation()"
                    (change)="widgetAggregation.set($any($event.target).value)"
                  >
                    @for (agg of widgetAllowedAggs(); track agg) {
                      <option [value]="agg">{{ agg }}</option>
                    }
                  </select>
                </div>
              }
            </div>

            <!-- Live Standalone Widget Preview -->
            <div class="gp-analytics-widget-preview">
              <gp-analytics-widget [widget]="draftWidget()" [catalog]="catalog()" />
            </div>
          </section>
        }
      </div>
    </div>
  `,
  styles: `
    @layer gp.components {
      .gp-analytics-designer {
        display: grid;
        grid-template-columns: 270px minmax(0, 1fr);
        gap: 1rem;
        align-items: start;
      }
      @media (max-width: 960px) {
        .gp-analytics-designer {
          grid-template-columns: 1fr;
        }
      }
      .gp-analytics-designer__sidebar {
        border: 1px solid var(--gp-color-border, #e2e8f0);
        border-radius: var(--gp-radius-lg, 10px);
        background: var(--gp-color-surface, #ffffff);
        padding: 0.85rem;
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
      }
      .gp-analytics-designer__pane-title {
        font-size: 0.82rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--gp-color-text-muted, #526071);
        padding-bottom: 0.4rem;
        border-bottom: 1px solid var(--gp-color-divider, #e2e8f0);
      }
      .gp-analytics-tree-group__toggle {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 0.4rem;
        padding: 0.35rem 0.25rem;
        border: none;
        background: transparent;
        color: inherit;
        cursor: pointer;
        font-size: 0.86rem;
        text-align: left;
      }
      .gp-analytics-tree-group__body {
        padding-left: 0.65rem;
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      .gp-analytics-tree-subgroup {
        padding-left: 0.5rem;
        border-left: 2px solid var(--gp-color-divider, #e2e8f0);
      }
      .gp-analytics-tree-subgroup__title {
        font-size: 0.76rem;
        font-weight: 700;
        color: var(--gp-color-text-muted, #526071);
        margin: 0.25rem 0;
      }
      .gp-analytics-tree-table__btn {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.4rem 0.55rem;
        border-radius: var(--gp-radius-sm, 6px);
        border: 1px solid transparent;
        background: transparent;
        color: inherit;
        font-size: 0.83rem;
        font-weight: 600;
        cursor: pointer;

        &:hover {
          background: var(--gp-color-surface-hover, rgba(79, 70, 229, 0.08));
        }

        &--active {
          background: var(--gp-color-primary-subtle, rgba(79, 70, 229, 0.12));
          border-color: var(--gp-color-primary, #4f46e5);
          color: var(--gp-color-primary, #4f46e5);
        }
      }
      .gp-analytics-tree-table__count {
        font-size: 0.72rem;
        opacity: 0.75;
      }
      .gp-analytics-tree-fields {
        padding: 0.35rem 0 0.25rem 0.65rem;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .gp-analytics-tree-field {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.8rem;
        cursor: pointer;
      }
      .gp-analytics-tree-field__name {
        flex: 1;
      }
      .gp-analytics-type-badge {
        font-size: 0.65rem;
        font-weight: 700;
        padding: 0.1rem 0.35rem;
        border-radius: 4px;
        background: var(--gp-color-surface-raised, #f1f5f9);
        color: var(--gp-color-text-secondary, #475569);
      }
      .gp-analytics-designer__main {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }
      .gp-analytics-card {
        border: 1px solid var(--gp-color-border, #e2e8f0);
        border-radius: var(--gp-radius-lg, 10px);
        background: var(--gp-color-surface, #ffffff);
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
      }
      .gp-analytics-card__head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }
      .gp-analytics-card__title {
        margin: 0;
        font-size: 1rem;
      }
      .gp-analytics-card__sub {
        font-size: 0.8rem;
        color: var(--gp-color-text-muted, #526071);
      }
      .gp-analytics-section-label {
        display: block;
        font-size: 0.74rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        color: var(--gp-color-text-secondary, #475569);
        margin-bottom: 0.3rem;
      }
      .gp-analytics-field-chips,
      .gp-analytics-pill-list,
      .gp-analytics-inline-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.45rem;
      }
      .gp-analytics-field-chip {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        padding: 0.25rem 0.5rem;
        border-radius: var(--gp-radius-sm, 6px);
        border: 1px solid var(--gp-color-border, #cbd5e1);
        background: var(--gp-color-surface-raised, #f8fafc);
        font-size: 0.8rem;
      }
      .gp-analytics-query-row {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
        align-items: flex-end;
      }
      .gp-analytics-query-group {
        display: flex;
        flex-direction: column;
      }
      .gp-analytics-select,
      .gp-analytics-input {
        padding: 0.32rem 0.55rem;
        border-radius: var(--gp-radius-sm, 6px);
        border: 1px solid var(--gp-input-border, #64748b);
        background: var(--gp-color-surface, #ffffff);
        color: var(--gp-color-text, #1e293b);
        font-size: 0.8rem;
      }
      .gp-analytics-input--sm {
        width: 84px;
      }
      .gp-analytics-pill {
        padding: 0.26rem 0.6rem;
        border-radius: 9999px;
        border: 1px solid var(--gp-color-border, #cbd5e1);
        background: var(--gp-color-surface-raised, #f8fafc);
        color: var(--gp-color-text, #1e293b);
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;

        &--active {
          background: var(--gp-color-primary, #4f46e5);
          color: var(--gp-color-primary-text, #ffffff);
          border-color: var(--gp-color-primary, #4f46e5);
        }
      }
      .gp-analytics-btn {
        padding: 0.38rem 0.75rem;
        border-radius: var(--gp-radius-sm, 6px);
        border: 1px solid var(--gp-color-border, #cbd5e1);
        background: var(--gp-color-surface-raised, #f8fafc);
        color: var(--gp-color-text, #1e293b);
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;

        &--primary {
          background: var(--gp-color-primary, #4f46e5);
          color: var(--gp-color-primary-text, #ffffff);
          border-color: var(--gp-color-primary, #4f46e5);
        }
      }
      .gp-analytics-tabular-wrap {
        border: 1px solid var(--gp-color-border, #e2e8f0);
        border-radius: var(--gp-radius-md, 8px);
        overflow: hidden;
      }
      .gp-analytics-tabular-meta {
        padding: 0.45rem 0.75rem;
        font-size: 0.78rem;
        background: var(--gp-color-surface-raised, #f1f5f9);
        border-bottom: 1px solid var(--gp-color-divider, #e2e8f0);
      }
      .gp-analytics-tabular-scroll {
        overflow-x: auto;
        max-height: 260px;
      }
      .gp-analytics-tabular-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.82rem;
      }
      .gp-analytics-tabular-table th,
      .gp-analytics-tabular-table td {
        padding: 0.45rem 0.7rem;
        text-align: left;
        border-bottom: 1px solid var(--gp-color-divider, #e2e8f0);
        white-space: nowrap;
      }
      .gp-analytics-agg-tag {
        font-size: 0.72rem;
        color: var(--gp-color-primary, #4f46e5);
      }
      .gp-analytics-empty-cell {
        text-align: center !important;
        color: var(--gp-color-text-muted, #526071);
        padding: 1rem !important;
      }
      .gp-analytics-widget-form {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 0.75rem;
      }
      .gp-analytics-widget-preview {
        padding-top: 0.5rem;
      }
    }
  `
})
export class GpAnalyticsDesigner {
  public catalog = input.required<GpAnalyticsCatalog>();
  public initialTableId = input<string>('');

  public queryChanged = output<GpAnalyticsQuery>();
  public widgetCreated = output<GpAnalyticsWidgetDefinition>();
  public datasetSaved = output<GpSavedDatasetDefinition>();

  protected collapsedGroups = signal<Set<string>>(new Set());
  protected selectedTableId = signal<string>('');
  protected activeJoinIds = signal<string[]>([]);
  protected selectedFields = signal<GpQuerySelectedField[]>([]);
  protected groupBy = signal<string[]>([]);
  protected sortField = signal<string>('');
  protected sortDirection = signal<'asc' | 'desc'>('desc');
  protected rowLimit = signal<number>(0);
  protected filters = signal<GpAnalyticsFilter[]>([]);

  protected draftFilterField = signal<string>('');
  protected draftFilterOp = signal<GpAnalyticsFilter['operator']>('eq');
  protected draftFilterValue = signal<string>('');

  // Widget Creator state
  protected widgetTitle = signal<string>('Custom BI Widget');
  protected widgetKind = signal<GpAnalyticsWidgetKind>('bar');
  protected widgetDimension = signal<string>('');
  protected widgetColumnField = signal<string>('');
  protected widgetMeasure = signal<string>('');
  protected widgetAggregation = signal<Exclude<GpAggregationType, 'none'>>('sum');

  protected allTables = computed<GpAnalyticsTable[]>(() => GpAnalyticsEngine.getAllTables(this.catalog()));

  protected availableRelations = computed(() =>
    GpAnalyticsEngine.getRelationsForTable(this.catalog(), this.selectedTableId())
  );

  protected activeTable = computed<GpAnalyticsTable | undefined>(() => {
    const id = this.selectedTableId();
    const list = this.allTables();
    const targetId = list.some((t) => t.id === id) ? id : list[0]?.id;
    if (!targetId) {
      return undefined;
    }
    return GpAnalyticsEngine.resolveJoinedTable(this.catalog(), targetId, this.activeJoinIds());
  });

  protected groupableFields = computed<GpAnalyticsField[]>(() => {
    const tbl = this.activeTable();
    return tbl ? tbl.fields.filter((f) => f.dataType === 'string' || f.dataType === 'date' || f.dataType === 'boolean') : [];
  });

  protected currentQuery = computed<GpAnalyticsQuery>(() => ({
    tableId: this.activeTable()?.id ?? '',
    joinIds: this.activeJoinIds().length > 0 ? this.activeJoinIds() : undefined,
    selectedFields: this.selectedFields(),
    groupBy: this.groupBy(),
    filters: this.filters(),
    sort: this.sortField() ? [{ field: this.sortField(), direction: this.sortDirection() }] : [],
    limit: this.rowLimit() > 0 ? this.rowLimit() : undefined
  }));

  protected tabularResult = computed<GpTabularQueryResult>(() => {
    const tbl = this.activeTable();
    if (!tbl) {
      return { tableId: '', columns: [], rows: [], totalRows: 0, summaryTotals: {} };
    }
    return GpAnalyticsEngine.executeQuery(tbl, this.currentQuery());
  });

  protected widgetAllowedAggs = computed<Exclude<GpAggregationType, 'none'>[]>(() => {
    const tbl = this.activeTable();
    const meta = tbl?.fields.find((f) => f.field === this.widgetMeasure());
    const allowed = getAllowedAggregationsForType(meta?.dataType ?? 'number').filter(
      (a): a is Exclude<GpAggregationType, 'none'> => a !== 'none'
    );
    return allowed;
  });

  protected draftWidget = computed<GpAnalyticsWidgetDefinition>(() => {
    const tbl = this.activeTable();
    return {
      id: `widget-${Date.now()}`,
      title: this.widgetTitle() || `${tbl?.name || 'Dataset'} Widget`,
      kind: this.widgetKind(),
      tableId: tbl?.id,
      query: this.currentQuery(),
      dimensionField: this.widgetDimension(),
      columnField: this.widgetColumnField() || undefined,
      measureField: this.widgetMeasure(),
      aggregation: this.widgetAggregation(),
      colSpan: this.widgetKind() === 'table' || this.widgetKind() === 'pivot' ? 2 : 1
    };
  });

  constructor() {
    effect(() => {
      const tables = this.allTables();
      if (tables.length > 0 && !this.selectedTableId()) {
        const initial = this.initialTableId();
        const target = tables.find((t) => t.id === initial) ?? tables[0];
        this.selectTable(target.id);
      }
    });
  }

  public selectTable(tableId: string): void {
    const tbl = this.allTables().find((t) => t.id === tableId);
    if (!tbl) {
      return;
    }
    this.selectedTableId.set(tbl.id);
    this.activeJoinIds.set([]);
    this.selectedFields.set(
      tbl.fields.map((f) => ({
        field: f.field,
        label: f.label,
        aggregation: 'none'
      }))
    );
    this.groupBy.set([]);
    this.filters.set([]);
    this.sortField.set('');
    this.draftFilterField.set(tbl.fields[0]?.field ?? '');

    const strFields = tbl.fields.filter((f) => f.dataType === 'string' || f.dataType === 'date');
    const numFields = tbl.fields.filter(
      (f) => f.dataType === 'currency' || f.dataType === 'number' || f.dataType === 'percent'
    );
    this.widgetDimension.set(strFields[0]?.field ?? tbl.fields[0]?.field ?? '');
    this.widgetColumnField.set(strFields[1]?.field ?? '');
    this.widgetMeasure.set(numFields[0]?.field ?? tbl.fields[0]?.field ?? '');
    this.widgetAggregation.set(numFields[0] ? 'sum' : 'count');
    this.widgetTitle.set(`${tbl.name} Overview`);
    this.queryChanged.emit(this.currentQuery());
  }

  protected isGroupExpanded(group: GpAnalyticsTableGroup): boolean {
    return !this.collapsedGroups().has(group.id);
  }

  protected toggleGroup(groupId: string): void {
    this.collapsedGroups.update((set) => {
      const next = new Set(set);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  }

  protected isFieldSelected(field: string): boolean {
    return this.selectedFields().some((f) => f.field === field);
  }

  protected toggleField(field: GpAnalyticsField): void {
    if (this.isFieldSelected(field.field)) {
      this.selectedFields.update((list) => list.filter((f) => f.field !== field.field));
    } else {
      this.selectedFields.update((list) => [...list, { field: field.field, label: field.label, aggregation: 'none' }]);
    }
    this.queryChanged.emit(this.currentQuery());
  }

  protected getAllowedAggs(fieldName: string): GpAggregationType[] {
    const meta = this.activeTable()?.fields.find((f) => f.field === fieldName);
    return getAllowedAggregationsForType(meta?.dataType ?? 'string');
  }

  protected setFieldAggregation(fieldName: string, agg: GpAggregationType): void {
    this.selectedFields.update((list) => list.map((f) => (f.field === fieldName ? { ...f, aggregation: agg } : f)));
    this.queryChanged.emit(this.currentQuery());
  }

  protected toggleGroupBy(fieldName: string): void {
    this.groupBy.update((list) => (list.includes(fieldName) ? list.filter((f) => f !== fieldName) : [...list, fieldName]));
    this.queryChanged.emit(this.currentQuery());
  }

  protected toggleJoin(relationId: string): void {
    const isActive = this.activeJoinIds().includes(relationId);
    const nextJoins = isActive
      ? this.activeJoinIds().filter((id) => id !== relationId)
      : [...this.activeJoinIds(), relationId];
    this.activeJoinIds.set(nextJoins);

    const resolved = GpAnalyticsEngine.resolveJoinedTable(this.catalog(), this.selectedTableId(), nextJoins);
    if (resolved) {
      const validFields = new Set(resolved.fields.map((f) => f.field));
      this.selectedFields.update((list) => list.filter((sf) => validFields.has(sf.field)));
      this.groupBy.update((list) => list.filter((gf) => validFields.has(gf)));
    }
    this.queryChanged.emit(this.currentQuery());
  }

  protected addFilter(): void {
    const field = this.draftFilterField();
    const val = this.draftFilterValue().trim();
    if (!field || !val) {
      return;
    }
    this.filters.update((list) => [...list, { field, operator: this.draftFilterOp(), value: val }]);
    this.draftFilterValue.set('');
    this.queryChanged.emit(this.currentQuery());
  }

  protected removeFilter(idx: number): void {
    this.filters.update((list) => list.filter((_, i) => i !== idx));
    this.queryChanged.emit(this.currentQuery());
  }

  public saveCurrentDataset(name?: string): GpSavedDatasetDefinition {
    const tbl = this.activeTable();
    const dataset: GpSavedDatasetDefinition = {
      id: `ds-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name || `${tbl?.name || 'Custom'} Dataset`,
      query: this.currentQuery()
    };
    this.datasetSaved.emit(dataset);
    return dataset;
  }

  public loadDataset(dataset: GpSavedDatasetDefinition): void {
    const q = dataset.query;
    if (!q?.tableId) {
      return;
    }
    this.selectTable(q.tableId);
    this.activeJoinIds.set(q.joinIds ? [...q.joinIds] : []);
    this.selectedFields.set(q.selectedFields?.length ? [...q.selectedFields] : this.selectedFields());
    this.groupBy.set(q.groupBy ? [...q.groupBy] : []);
    this.filters.set(q.filters ? [...q.filters] : []);
    if (q.sort && q.sort.length > 0) {
      this.sortField.set(q.sort[0].field);
      this.sortDirection.set(q.sort[0].direction);
    }
    this.rowLimit.set(q.limit ?? 0);
    this.queryChanged.emit(this.currentQuery());
  }

  public exportDatasetJson(name?: string): string {
    return GpAnalyticsSerializer.exportDatasetJson(this.saveCurrentDataset(name));
  }

  public exportWidgetJson(): string {
    return GpAnalyticsSerializer.exportWidgetJson(this.draftWidget());
  }

  protected emitWidget(): void {
    this.widgetCreated.emit({ ...this.draftWidget(), id: `widget-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` });
  }

  protected exportTabularCsv(): string {
    const res = this.tabularResult();
    const cols = res.columns.map((c) => ({ field: c.field, header: c.label }));
    return GpAnalyticsEngine.exportRowsToCsv(res.rows, cols);
  }

  protected formatCell(val: unknown, dataType: GpAnalyticsField['dataType']): string {
    return GpAnalyticsEngine.formatValue(val, dataType);
  }

  protected typeLabel(dataType: GpAnalyticsField['dataType']): string {
    switch (dataType) {
      case 'currency':
        return '$';
      case 'percent':
        return '%';
      case 'number':
        return 'NUM';
      case 'date':
        return 'DATE';
      case 'boolean':
        return 'BOOL';
      default:
        return 'STR';
    }
  }
}

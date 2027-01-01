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
  GpAnalyticsWidgetLibrary,
  GpQuerySelectedField,
  GpSavedDatasetDefinition,
  GpTabularQueryResult,
  getAllowedAggregationsForType
} from '../../models/analytics.models';
import { GpAnalyticsEngine } from '../../engine/analytics-engine';
import { GpAnalyticsSerializer } from '../../engine/analytics-serializer';
import { generateAnalyticsId } from '../../utils/uuid-v7';
import { GpAnalyticsWidget } from '../analytics-widget/analytics-widget';

type DropZoneKind = 'fields' | 'groupBy' | 'sort' | 'filter' | null;

/**
 * 3-Column Drag-and-Drop BI Query & Widget Designer (`<gp-analytics-designer>`).
 * - **Left Pane**: Hierarchical Table Group Tree with draggable typed fields & join toggles.
 * - **Middle Pane**: Live Tabular Dataset output, Save Dataset bar, Saved Datasets switcher,
 *   and Widget Creator that saves widgets directly into a `GpAnalyticsWidgetLibrary`.
 * - **Right Pane**: Drag-and-Drop Field Configuration Inspector (Selected Fields drop zone with
 *   type-aware aggregations, Group By drop zone, Sort & Limit drop zone, and Filters drop zone).
 */
@Component({
  selector: 'gp-analytics-designer',
  imports: [GpAnalyticsWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="gp-analytics-designer" role="region" aria-label="BI Drag and Drop Query and Widget Designer">
      <!-- LEFT PANE: Draggable Field Tree -->
      <aside class="gp-analytics-designer__left" aria-label="Data catalog schema tree">
        <div class="gp-analytics-designer__pane-title">1. Fields &amp; Tables ({{ allTables().length }})</div>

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
                      <!-- Join Related Tables -->
                      @if (availableRelations().length > 0) {
                        <div class="gp-analytics-tree-joins">
                          <span class="gp-analytics-mini-label">Link / Join Tables:</span>
                          @for (rel of availableRelations(); track rel.id) {
                            <button
                              type="button"
                              class="gp-analytics-join-chip"
                              [class.gp-analytics-join-chip--active]="activeJoinIds().includes(rel.id)"
                              [attr.aria-pressed]="activeJoinIds().includes(rel.id)"
                              (click)="toggleJoin(rel.id)"
                            >
                              🔗 {{ rel.name || rel.toTableId }}
                            </button>
                          }
                        </div>
                      }

                      <div class="gp-analytics-tree-hint">Drag fields to the right panel or click +</div>
                      <div class="gp-analytics-tree-fields">
                        @for (f of resolvedTbl.fields; track f.id || f.field) {
                          <div
                            class="gp-analytics-drag-field"
                            [class.gp-analytics-drag-field--selected]="isFieldSelected(f.field)"
                            draggable="true"
                            (dragstart)="onFieldDragStart($event, f)"
                            (dragend)="onFieldDragEnd()"
                            [title]="(f.description || f.label) + ' — Drag to right panel'"
                          >
                            <span class="gp-analytics-drag-grip" aria-hidden="true">⋮⋮</span>
                            <span class="gp-analytics-drag-field__name">{{ f.label }}</span>
                            <span class="gp-analytics-type-badge">{{ typeLabel(f.dataType) }}</span>
                            <button
                              type="button"
                              class="gp-analytics-add-field-btn"
                              [attr.aria-label]="(isFieldSelected(f.field) ? 'Remove ' : 'Add ') + f.label"
                              (click)="toggleField(f)"
                            >
                              {{ isFieldSelected(f.field) ? '✓' : '+' }}
                            </button>
                          </div>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>
        }
      </aside>

      <!-- MIDDLE PANE: Live Tabular Data Preview + Save Dataset + Widget Studio -->
      <div class="gp-analytics-designer__center">
        @if (activeTable(); as tbl) {
          <section class="gp-analytics-card" aria-label="Live tabular dataset output">
            <div class="gp-analytics-card__head">
              <div>
                <h3 class="gp-analytics-card__title">2. Dataset Preview — {{ tbl.name }}</h3>
                <span class="gp-analytics-card__sub">
                  {{ tabularResult().rows.length }} of {{ tabularResult().totalRows }} rows •
                  {{ tabularResult().columns.length }} columns
                </span>
              </div>
              <div class="gp-analytics-inline-row">
                <input
                  type="text"
                  class="gp-analytics-input"
                  placeholder="Dataset name..."
                  aria-label="Dataset name"
                  [value]="datasetName()"
                  (input)="datasetName.set($any($event.target).value)"
                />
                <button type="button" class="gp-analytics-btn gp-analytics-btn--primary" (click)="saveCurrentDataset()">
                  Save Dataset
                </button>
                <button type="button" class="gp-analytics-btn" (click)="exportTabularCsv()">CSV</button>
              </div>
            </div>

            <!-- Saved Datasets Bar -->
            @if (savedDatasets().length > 0) {
              <div class="gp-analytics-saved-bar">
                <span class="gp-analytics-mini-label">Saved Datasets:</span>
                @for (ds of savedDatasets(); track ds.id) {
                  <button
                    type="button"
                    class="gp-analytics-pill"
                    [class.gp-analytics-pill--active]="activeSavedDatasetId() === ds.id"
                    (click)="loadDataset(ds)"
                  >
                    📊 {{ ds.name }}
                  </button>
                }
              </div>
            }

            <!-- Live Tabular Output -->
            <div class="gp-analytics-tabular-wrap">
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
                          Drag fields into the right panel or adjust filters to preview data.
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <!-- CREATE WIDGET FROM SAVED DATASET & STORE IN LIBRARY -->
          <section class="gp-analytics-card" aria-label="Create widget and save to library">
            <div class="gp-analytics-card__head">
              <div>
                <h3 class="gp-analytics-card__title">Create Widget &amp; Save to Library</h3>
                <span class="gp-analytics-card__sub">
                  Build a KPI, Chart, Pivot, or Table from a saved dataset and store it in a Widget Library for dashboards.
                </span>
              </div>
              <div class="gp-analytics-inline-row">
                @if (widgetLibraries().length > 0) {
                  <select
                    class="gp-analytics-select"
                    aria-label="Target widget library"
                    [value]="selectedLibraryId()"
                    (change)="selectedLibraryId.set($any($event.target).value)"
                  >
                    @for (lib of widgetLibraries(); track lib.id) {
                      <option [value]="lib.id">Library: {{ lib.name }}</option>
                    }
                  </select>
                }
                <button type="button" class="gp-analytics-btn gp-analytics-btn--primary" (click)="emitWidget()">
                  + Save to Library
                </button>
              </div>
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
                  <label class="gp-analytics-section-label" for="gp-w-dim">Dimension</label>
                  <select
                    id="gp-w-dim"
                    class="gp-analytics-select"
                    [value]="widgetDimension()"
                    (change)="widgetDimension.set($any($event.target).value)"
                  >
                    @for (f of tbl.fields; track f.id || f.field) {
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
                      @for (f of tbl.fields; track f.id || f.field) {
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
                    @for (f of tbl.fields; track f.id || f.field) {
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

            <div class="gp-analytics-widget-preview">
              <gp-analytics-widget [widget]="draftWidget()" [catalog]="catalog()" />
            </div>
          </section>
        }
      </div>

      <!-- RIGHT PANE: Drop Zones & Field Configuration Inspector -->
      <aside class="gp-analytics-designer__right" aria-label="Field configuration drop zones">
        <div class="gp-analytics-designer__pane-title">3. Configure Fields (Drop Here)</div>

        <!-- DROP ZONE 1: Selected Fields & Aggregations -->
        <div
          class="gp-analytics-dropzone"
          [class.gp-analytics-dropzone--over]="dragOverZone() === 'fields'"
          (dragover)="onZoneDragOver($event, 'fields')"
          (dragleave)="onZoneDragLeave('fields')"
          (drop)="onDropZone($event, 'fields')"
        >
          <span class="gp-analytics-section-label">Selected Columns ({{ selectedFields().length }})</span>
          @for (sf of selectedFields(); track sf.field; let idx = $index) {
            <div class="gp-analytics-config-item">
              <div class="gp-analytics-config-item__top">
                <strong class="gp-analytics-config-item__name">{{ sf.label || sf.field }}</strong>
                <div class="gp-analytics-config-item__btns">
                  <button
                    type="button"
                    class="gp-analytics-icon-btn"
                    [disabled]="idx === 0"
                    aria-label="Move column up"
                    (click)="moveSelectedField(idx, -1)"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    class="gp-analytics-icon-btn"
                    [disabled]="idx === selectedFields().length - 1"
                    aria-label="Move column down"
                    (click)="moveSelectedField(idx, 1)"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    class="gp-analytics-icon-btn"
                    aria-label="Remove column"
                    (click)="removeSelectedField(sf.field)"
                  >
                    ×
                  </button>
                </div>
              </div>
              <select
                class="gp-analytics-select gp-analytics-select--full"
                [attr.aria-label]="'Aggregation for ' + (sf.label || sf.field)"
                [value]="sf.aggregation || 'none'"
                (change)="setFieldAggregation(sf.field, $any($event.target).value)"
              >
                @for (agg of getAllowedAggs(sf.field); track agg) {
                  <option [value]="agg">{{ agg === 'none' ? 'Raw Value' : 'Agg: ' + agg }}</option>
                }
              </select>
            </div>
          } @empty {
            <div class="gp-analytics-drop-hint">Drop fields here to add columns</div>
          }
        </div>

        <!-- DROP ZONE 2: Group By -->
        <div
          class="gp-analytics-dropzone"
          [class.gp-analytics-dropzone--over]="dragOverZone() === 'groupBy'"
          (dragover)="onZoneDragOver($event, 'groupBy')"
          (dragleave)="onZoneDragLeave('groupBy')"
          (drop)="onDropZone($event, 'groupBy')"
        >
          <span class="gp-analytics-section-label">Group By ({{ groupBy().length }})</span>
          <div class="gp-analytics-pill-list">
            @for (gf of groupBy(); track gf) {
              <button
                type="button"
                class="gp-analytics-pill gp-analytics-pill--active"
                (click)="toggleGroupBy(gf)"
              >
                {{ getFieldLabel(gf) }} ×
              </button>
            } @empty {
              <div class="gp-analytics-drop-hint">Drop dimension fields here to group</div>
            }
          </div>
        </div>

        <!-- DROP ZONE 3: Sort & Limit -->
        <div
          class="gp-analytics-dropzone"
          [class.gp-analytics-dropzone--over]="dragOverZone() === 'sort'"
          (dragover)="onZoneDragOver($event, 'sort')"
          (dragleave)="onZoneDragLeave('sort')"
          (drop)="onDropZone($event, 'sort')"
        >
          <span class="gp-analytics-section-label">Sort &amp; Row Limit</span>
          <div class="gp-analytics-inline-row">
            <select
              class="gp-analytics-select"
              style="flex: 1"
              aria-label="Sort field"
              [value]="sortField()"
              (change)="sortField.set($any($event.target).value)"
            >
              <option value="">No Sorting</option>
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
          <div class="gp-analytics-inline-row" style="margin-top: 0.4rem">
            <label class="gp-analytics-mini-label" for="gp-designer-limit">Limit:</label>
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

        <!-- DROP ZONE 4: Filters -->
        @if (activeTable(); as tbl) {
          <div
            class="gp-analytics-dropzone"
            [class.gp-analytics-dropzone--over]="dragOverZone() === 'filter'"
            (dragover)="onZoneDragOver($event, 'filter')"
            (dragleave)="onZoneDragLeave('filter')"
            (drop)="onDropZone($event, 'filter')"
          >
            <span class="gp-analytics-section-label">Filters ({{ filters().length }})</span>
            <select
              class="gp-analytics-select gp-analytics-select--full"
              aria-label="Filter field"
              [value]="draftFilterField()"
              (change)="draftFilterField.set($any($event.target).value)"
            >
              @for (f of tbl.fields; track f.id || f.field) {
                <option [value]="f.field">{{ f.label }}</option>
              }
            </select>
            <div class="gp-analytics-inline-row" style="margin-top: 0.35rem">
              <select
                class="gp-analytics-select"
                aria-label="Filter operator"
                [value]="draftFilterOp()"
                (change)="draftFilterOp.set($any($event.target).value)"
              >
                <option value="eq">=</option>
                <option value="neq">!=</option>
                <option value="contains">Contains</option>
                <option value="gt">&gt;</option>
                <option value="gte">&gt;=</option>
                <option value="lt">&lt;</option>
                <option value="lte">&lt;=</option>
              </select>
              <input
                type="text"
                class="gp-analytics-input"
                style="flex: 1; min-width: 0"
                placeholder="Value..."
                aria-label="Filter value"
                [value]="draftFilterValue()"
                (input)="draftFilterValue.set($any($event.target).value)"
              />
              <button type="button" class="gp-analytics-btn" (click)="addFilter()">+</button>
            </div>
            @if (filters().length > 0) {
              <div class="gp-analytics-pill-list" style="margin-top: 0.4rem">
                @for (fl of filters(); track $index) {
                  <button
                    type="button"
                    class="gp-analytics-pill gp-analytics-pill--active"
                    (click)="removeFilter($index)"
                  >
                    {{ getFieldLabel(fl.field) }} {{ fl.operator }} {{ fl.value }} ×
                  </button>
                }
              </div>
            }
          </div>
        }
      </aside>
    </div>
  `,
  styles: `
    @layer gp.components {
      .gp-analytics-designer {
        display: grid;
        grid-template-columns: 250px minmax(0, 1fr) 280px;
        gap: 1rem;
        align-items: start;
      }
      @media (max-width: 1180px) {
        .gp-analytics-designer {
          grid-template-columns: 1fr;
        }
      }
      .gp-analytics-designer__left,
      .gp-analytics-designer__right {
        border: 1px solid var(--gp-color-border, #e2e8f0);
        border-radius: var(--gp-radius-lg, 10px);
        background: var(--gp-color-surface, #ffffff);
        padding: 0.85rem;
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
      }
      .gp-analytics-designer__center {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        min-width: 0;
      }
      .gp-analytics-designer__pane-title {
        font-size: 0.78rem;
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
        padding: 0.3rem 0.2rem;
        border: none;
        background: transparent;
        color: inherit;
        cursor: pointer;
        font-size: 0.85rem;
        text-align: left;
      }
      .gp-analytics-tree-group__body {
        padding-left: 0.5rem;
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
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
      .gp-analytics-tree-joins {
        display: flex;
        flex-wrap: wrap;
        gap: 0.3rem;
        padding: 0.35rem 0.25rem;
      }
      .gp-analytics-join-chip {
        padding: 0.2rem 0.45rem;
        border-radius: 6px;
        border: 1px solid var(--gp-color-border, #cbd5e1);
        background: var(--gp-color-surface-raised, #f8fafc);
        color: inherit;
        font-size: 0.72rem;
        font-weight: 600;
        cursor: pointer;

        &--active {
          background: var(--gp-color-primary, #4f46e5);
          color: var(--gp-color-primary-text, #ffffff);
          border-color: var(--gp-color-primary, #4f46e5);
        }
      }
      .gp-analytics-tree-hint {
        font-size: 0.7rem;
        color: var(--gp-color-text-muted, #526071);
        padding: 0.15rem 0.25rem;
      }
      .gp-analytics-tree-fields {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        padding-top: 0.2rem;
      }
      .gp-analytics-drag-field {
        display: flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.32rem 0.45rem;
        border-radius: var(--gp-radius-sm, 6px);
        border: 1px solid var(--gp-color-border, #e2e8f0);
        background: var(--gp-color-surface-raised, #f8fafc);
        font-size: 0.78rem;
        cursor: grab;
        user-select: none;

        &:active {
          cursor: grabbing;
        }
        &--selected {
          border-color: var(--gp-color-primary, #4f46e5);
        }
      }
      .gp-analytics-drag-grip {
        opacity: 0.5;
        font-size: 0.75rem;
      }
      .gp-analytics-drag-field__name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .gp-analytics-add-field-btn,
      .gp-analytics-icon-btn {
        width: 22px;
        height: 22px;
        border-radius: 4px;
        border: 1px solid var(--gp-color-border, #cbd5e1);
        background: var(--gp-color-surface, #ffffff);
        color: inherit;
        font-size: 0.75rem;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .gp-analytics-type-badge {
        font-size: 0.62rem;
        font-weight: 700;
        padding: 0.08rem 0.3rem;
        border-radius: 4px;
        background: var(--gp-color-surface, #ffffff);
        color: var(--gp-color-text-secondary, #475569);
      }
      .gp-analytics-dropzone {
        padding: 0.6rem;
        border-radius: var(--gp-radius-md, 8px);
        border: 1.5px dashed var(--gp-color-border, #cbd5e1);
        background: var(--gp-color-surface-raised, #f8fafc);
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
        transition: border-color 120ms ease, background 120ms ease;

        &--over {
          border-color: var(--gp-color-primary, #4f46e5);
          background: color-mix(in oklch, var(--gp-color-primary, #4f46e5) 10%, transparent);
        }
      }
      .gp-analytics-drop-hint {
        font-size: 0.75rem;
        color: var(--gp-color-text-muted, #526071);
        text-align: center;
        padding: 0.35rem 0;
      }
      .gp-analytics-config-item {
        padding: 0.4rem 0.5rem;
        border-radius: var(--gp-radius-sm, 6px);
        border: 1px solid var(--gp-color-border, #e2e8f0);
        background: var(--gp-color-surface, #ffffff);
        display: flex;
        flex-direction: column;
        gap: 0.3rem;
      }
      .gp-analytics-config-item__top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.3rem;
      }
      .gp-analytics-config-item__name {
        font-size: 0.78rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .gp-analytics-config-item__btns {
        display: flex;
        gap: 0.2rem;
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
      .gp-analytics-saved-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.4rem;
      }
      .gp-analytics-mini-label {
        font-size: 0.74rem;
        font-weight: 700;
        color: var(--gp-color-text-muted, #526071);
      }
      .gp-analytics-section-label {
        display: block;
        font-size: 0.72rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        color: var(--gp-color-text-secondary, #475569);
      }
      .gp-analytics-pill-list,
      .gp-analytics-inline-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.4rem;
      }
      .gp-analytics-query-group {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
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
      .gp-analytics-select--full {
        width: 100%;
      }
      .gp-analytics-input--sm {
        width: 84px;
      }
      .gp-analytics-pill {
        padding: 0.24rem 0.55rem;
        border-radius: 9999px;
        border: 1px solid var(--gp-color-border, #cbd5e1);
        background: var(--gp-color-surface-raised, #f8fafc);
        color: var(--gp-color-text, #1e293b);
        font-size: 0.75rem;
        font-weight: 600;
        cursor: pointer;

        &--active {
          background: var(--gp-color-primary, #4f46e5);
          color: var(--gp-color-primary-text, #ffffff);
          border-color: var(--gp-color-primary, #4f46e5);
        }
      }
      .gp-analytics-btn {
        padding: 0.36rem 0.7rem;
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
      .gp-analytics-tabular-scroll {
        overflow-x: auto;
        max-height: 290px;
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
        grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
        gap: 0.65rem;
      }
      .gp-analytics-widget-preview {
        padding-top: 0.4rem;
      }
    }
  `
})
export class GpAnalyticsDesigner {
  public catalog = input.required<GpAnalyticsCatalog>();
  public initialTableId = input<string>('');
  public savedDatasets = input<GpSavedDatasetDefinition[]>([]);
  public widgetLibraries = input<GpAnalyticsWidgetLibrary[]>([]);

  public queryChanged = output<GpAnalyticsQuery>();
  public widgetCreated = output<GpAnalyticsWidgetDefinition>();
  public widgetSavedToLibrary = output<{ libraryId: string; widget: GpAnalyticsWidgetDefinition }>();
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
  protected datasetName = signal<string>('');
  protected activeSavedDatasetId = signal<string>('');
  protected selectedLibraryId = signal<string>('');

  protected draggingField = signal<GpAnalyticsField | null>(null);
  protected dragOverZone = signal<DropZoneKind>(null);

  protected draftFilterField = signal<string>('');
  protected draftFilterOp = signal<GpAnalyticsFilter['operator']>('eq');
  protected draftFilterValue = signal<string>('');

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
    return getAllowedAggregationsForType(meta?.dataType ?? 'number').filter(
      (a): a is Exclude<GpAggregationType, 'none'> => a !== 'none'
    );
  });

  protected draftWidget = computed<GpAnalyticsWidgetDefinition>(() => {
    const tbl = this.activeTable();
    return {
      id: generateAnalyticsId(),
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
    effect(() => {
      const libs = this.widgetLibraries();
      if (libs.length > 0 && !this.selectedLibraryId()) {
        this.selectedLibraryId.set(libs[0].id);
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
    this.activeSavedDatasetId.set('');
    this.datasetName.set(`${tbl.name} Dataset`);
    this.selectedFields.set(
      tbl.fields.slice(0, 5).map((f) => ({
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

  // --- Drag & Drop Handlers ---

  protected onFieldDragStart(event: DragEvent, field: GpAnalyticsField): void {
    this.draggingField.set(field);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copy';
      event.dataTransfer.setData('text/plain', field.field);
    }
  }

  protected onFieldDragEnd(): void {
    this.draggingField.set(null);
    this.dragOverZone.set(null);
  }

  protected onZoneDragOver(event: DragEvent, zone: DropZoneKind): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
    if (this.dragOverZone() !== zone) {
      this.dragOverZone.set(zone);
    }
  }

  protected onZoneDragLeave(zone: DropZoneKind): void {
    if (this.dragOverZone() === zone) {
      this.dragOverZone.set(null);
    }
  }

  protected onDropZone(event: DragEvent, zone: DropZoneKind): void {
    event.preventDefault();
    const fieldName = this.draggingField()?.field || event.dataTransfer?.getData('text/plain');
    this.dragOverZone.set(null);
    this.draggingField.set(null);
    if (!fieldName) {
      return;
    }
    const meta = this.activeTable()?.fields.find((f) => f.field === fieldName);
    if (!meta) {
      return;
    }

    if (zone === 'fields') {
      if (!this.isFieldSelected(meta.field)) {
        this.selectedFields.update((list) => [...list, { field: meta.field, label: meta.label, aggregation: 'none' }]);
      }
    } else if (zone === 'groupBy') {
      if (!this.groupBy().includes(meta.field)) {
        this.groupBy.update((list) => [...list, meta.field]);
      }
    } else if (zone === 'sort') {
      this.sortField.set(meta.field);
    } else if (zone === 'filter') {
      this.draftFilterField.set(meta.field);
    }
    this.queryChanged.emit(this.currentQuery());
  }

  // --- Field & Group Management ---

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
      this.removeSelectedField(field.field);
    } else {
      this.selectedFields.update((list) => [...list, { field: field.field, label: field.label, aggregation: 'none' }]);
      this.queryChanged.emit(this.currentQuery());
    }
  }

  protected removeSelectedField(field: string): void {
    this.selectedFields.update((list) => list.filter((f) => f.field !== field));
    this.queryChanged.emit(this.currentQuery());
  }

  protected moveSelectedField(index: number, delta: -1 | 1): void {
    const list = [...this.selectedFields()];
    const target = index + delta;
    if (target < 0 || target >= list.length) {
      return;
    }
    const [moved] = list.splice(index, 1);
    list.splice(target, 0, moved);
    this.selectedFields.set(list);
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
      id: generateAnalyticsId(),
      name: (name || this.datasetName()).trim() || `${tbl?.name || 'Custom'} Dataset`,
      query: this.currentQuery()
    };
    this.activeSavedDatasetId.set(dataset.id);
    this.datasetSaved.emit(dataset);
    return dataset;
  }

  public loadDataset(dataset: GpSavedDatasetDefinition): void {
    const q = dataset.query;
    if (!q?.tableId) {
      return;
    }
    this.selectTable(q.tableId);
    this.activeSavedDatasetId.set(dataset.id);
    this.datasetName.set(dataset.name);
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
    const widget: GpAnalyticsWidgetDefinition = { ...this.draftWidget(), id: generateAnalyticsId() };
    this.widgetCreated.emit(widget);
    const libId = this.selectedLibraryId() || this.widgetLibraries()[0]?.id;
    if (libId) {
      this.widgetSavedToLibrary.emit({ libraryId: libId, widget });
    }
  }

  protected exportTabularCsv(): string {
    const res = this.tabularResult();
    const cols = res.columns.map((c) => ({ field: c.field, header: c.label }));
    return GpAnalyticsEngine.exportRowsToCsv(res.rows, cols);
  }

  protected getFieldLabel(fieldName: string): string {
    return this.activeTable()?.fields.find((f) => f.field === fieldName)?.label ?? fieldName;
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

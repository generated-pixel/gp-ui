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

interface DraggedFieldPayload {
  table: GpAnalyticsTable;
  field: GpAnalyticsField;
}

/**
 * 3-Column Drag-and-Drop BI Query & Widget Designer (`<gp-analytics-designer>`).
 * - Starts completely empty (nothing selected; expanding a table only reveals its fields).
 * - Enforces direct-join table eligibility: initially all tables are enabled; once a field is picked
 *   from a table, only active tables and tables directly joined to them remain enabled.
 * - Left Pane: Table Group Tree with draggable typed fields.
 * - Middle Pane: Live Tabular Dataset output, Save Dataset bar, Saved Datasets switcher & Widget Studio.
 * - Right Pane: Drag-and-Drop Field Configuration Inspector (Selected Columns, Group By, Sort & Filter).
 */
@Component({
  selector: 'gp-analytics-designer',
  imports: [GpAnalyticsWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="gp-analytics-designer" role="region" aria-label="BI Drag and Drop Query and Widget Designer">
      <!-- LEFT PANE: Table Tree & Draggable Typed Fields (Pick & Choose) -->
      <aside class="gp-analytics-designer__left" aria-label="Data catalog schema tree">
        <div class="gp-analytics-designer__pane-title">1. Fields &amp; Tables ({{ allTables().length }})</div>
        <div class="gp-analytics-tree-hint">
          Expand any enabled table and drag fields to the right panel (or click +).
          @if (selectedTableIds().size > 0) {
            <span>Only directly joined tables remain enabled.</span>
          }
        </div>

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
                  <div
                    class="gp-analytics-tree-table"
                    [class.gp-analytics-tree-table--disabled]="!isTableEnabled(tbl.id)"
                  >
                    <button
                      type="button"
                      class="gp-analytics-tree-table__btn"
                      [class.gp-analytics-tree-table__btn--active]="selectedTableIds().has(tbl.id)"
                      [class.gp-analytics-tree-table__btn--disabled]="!isTableEnabled(tbl.id)"
                      [attr.aria-expanded]="isTableExpanded(tbl.id)"
                      [attr.aria-disabled]="!isTableEnabled(tbl.id) || null"
                      [title]="isTableEnabled(tbl.id) ? 'Expand ' + tbl.name : 'Not directly joined to active tables'"
                      (click)="toggleTableExpand(tbl.id)"
                    >
                      <span>{{ isTableExpanded(tbl.id) ? '▾' : '▸' }} ⊞ {{ tbl.name }}</span>
                      <span class="gp-analytics-tree-table__count">
                        @if (!isTableEnabled(tbl.id)) {
                          🔒
                        } @else {
                          {{ tbl.rows.length }}
                        }
                      </span>
                    </button>

                    @if (isTableExpanded(tbl.id)) {
                      <div class="gp-analytics-tree-fields">
                        @for (f of tbl.fields; track f.id || f.field) {
                          <div
                            class="gp-analytics-drag-field"
                            [class.gp-analytics-drag-field--selected]="isTableFieldSelected(tbl.id, f.field)"
                            [class.gp-analytics-drag-field--disabled]="!isTableEnabled(tbl.id)"
                            [attr.draggable]="isTableEnabled(tbl.id)"
                            (dragstart)="onFieldDragStart($event, tbl, f)"
                            (dragend)="onFieldDragEnd()"
                            [title]="
                              isTableEnabled(tbl.id)
                                ? (f.description || f.label) + ' — Drag to right panel or click +'
                                : 'Table is not directly joined to currently selected tables'
                            "
                          >
                            <span class="gp-analytics-drag-grip" aria-hidden="true">⋮⋮</span>
                            <span class="gp-analytics-drag-field__name">{{ f.label }}</span>
                            <span class="gp-analytics-type-badge">{{ typeLabel(f.dataType) }}</span>
                            <button
                              type="button"
                              class="gp-analytics-add-field-btn"
                              [disabled]="!isTableEnabled(tbl.id)"
                              [attr.aria-label]="(isTableFieldSelected(tbl.id, f.field) ? 'Remove ' : 'Add ') + f.label"
                              (click)="toggleField(tbl, f)"
                            >
                              {{ isTableFieldSelected(tbl.id, f.field) ? '✓' : '+' }}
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
        <section class="gp-analytics-card" aria-label="Live tabular dataset output">
          <div class="gp-analytics-card__head">
            <div>
              <h3 class="gp-analytics-card__title">
                2. Dataset Preview
                @if (activeTable(); as tbl) {
                  — {{ tbl.name }}
                }
              </h3>
              <span class="gp-analytics-card__sub">
                @if (selectedFields().length > 0) {
                  {{ tabularResult().rows.length }} of {{ tabularResult().totalRows }} rows •
                  {{ tabularResult().columns.length }} columns
                  @if (activeJoinIds().length > 0) {
                    • {{ activeJoinIds().length }} table join(s) active
                  }
                } @else {
                  No fields selected yet — pick fields from any table on the left.
                }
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
              <button
                type="button"
                class="gp-analytics-btn gp-analytics-btn--primary"
                [disabled]="selectedFields().length === 0"
                (click)="saveCurrentDataset()"
              >
                Save Dataset
              </button>
              <button
                type="button"
                class="gp-analytics-btn"
                [disabled]="selectedFields().length === 0"
                (click)="clearAll()"
              >
                Clear
              </button>
              <button
                type="button"
                class="gp-analytics-btn"
                [disabled]="selectedFields().length === 0"
                (click)="exportTabularCsv()"
              >
                CSV
              </button>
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
            @if (selectedFields().length === 0) {
              <div class="gp-analytics-empty-state">
                <strong>Start building your dataset</strong>
                <p>
                  Expand any table on the left and drag fields into the <strong>Configure Fields</strong> panel on the
                  right (or click <code>+</code>). Once you pick a field, directly joined tables stay unlocked while
                  unlinked tables automatically disable.
                </p>
              </div>
            } @else {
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
            }
          </div>
        </section>

        <!-- CREATE WIDGET FROM SAVED DATASET & STORE IN LIBRARY -->
        @if (activeTable(); as tbl) {
          @if (selectedFields().length > 0) {
            <section class="gp-analytics-card" aria-label="Create widget and save to library">
              <div class="gp-analytics-card__head">
                <div>
                  <h3 class="gp-analytics-card__title">Create Widget &amp; Save to Library</h3>
                  <span class="gp-analytics-card__sub">
                    Build a KPI, Chart, Pivot, or Table from this dataset and store it in a Widget Library.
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
                      @for (sf of selectedFields(); track sf.field) {
                        <option [value]="sf.field">{{ sf.label || sf.field }}</option>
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
                        @for (sf of selectedFields(); track sf.field) {
                          <option [value]="sf.field">{{ sf.label || sf.field }}</option>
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
                      @for (sf of selectedFields(); track sf.field) {
                        <option [value]="sf.field">{{ sf.label || sf.field }}</option>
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
            <div class="gp-analytics-drop-hint">Drag &amp; drop fields from the left here</div>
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
            [disabled]="selectedFields().length === 0"
            [value]="draftFilterField()"
            (change)="draftFilterField.set($any($event.target).value)"
          >
            @for (sf of selectedFields(); track sf.field) {
              <option [value]="sf.field">{{ sf.label || sf.field }}</option>
            }
          </select>
          <div class="gp-analytics-inline-row" style="margin-top: 0.35rem">
            <select
              class="gp-analytics-select"
              aria-label="Filter operator"
              [disabled]="selectedFields().length === 0"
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
              [disabled]="selectedFields().length === 0"
              [value]="draftFilterValue()"
              (input)="draftFilterValue.set($any($event.target).value)"
            />
            <button
              type="button"
              class="gp-analytics-btn"
              [disabled]="selectedFields().length === 0"
              (click)="addFilter()"
            >
              +
            </button>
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
      </aside>
    </div>
  `,
  styles: `
    @layer gp.components {
      .gp-analytics-designer {
        display: grid;
        grid-template-columns: 260px minmax(0, 1fr) 280px;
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
      .gp-analytics-tree-table--disabled {
        opacity: 0.48;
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

        &:hover:not(.gp-analytics-tree-table__btn--disabled) {
          background: var(--gp-color-surface-hover, rgba(79, 70, 229, 0.08));
        }
        &--active {
          background: var(--gp-color-primary-subtle, rgba(79, 70, 229, 0.12));
          border-color: var(--gp-color-primary, #4f46e5);
          color: var(--gp-color-primary, #4f46e5);
        }
        &--disabled {
          cursor: not-allowed;
        }
      }
      .gp-analytics-tree-table__count {
        font-size: 0.72rem;
        opacity: 0.75;
      }
      .gp-analytics-tree-hint {
        font-size: 0.72rem;
        color: var(--gp-color-text-muted, #526071);
        line-height: 1.4;
      }
      .gp-analytics-tree-fields {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        padding: 0.25rem 0 0.2rem 0.4rem;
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
          background: color-mix(in oklch, var(--gp-color-primary, #4f46e5) 8%, transparent);
        }
        &--disabled {
          cursor: not-allowed;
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

        &:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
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
      .gp-analytics-empty-state {
        padding: 2rem 1.25rem;
        text-align: center;
        color: var(--gp-color-text-muted, #526071);
        font-size: 0.86rem;

        strong {
          color: var(--gp-color-text, #1e293b);
        }
        p {
          margin: 0.5rem auto 0;
          max-width: 480px;
          line-height: 1.5;
        }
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

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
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
  public savedDatasets = input<GpSavedDatasetDefinition[]>([]);
  public widgetLibraries = input<GpAnalyticsWidgetLibrary[]>([]);

  public queryChanged = output<GpAnalyticsQuery>();
  public widgetCreated = output<GpAnalyticsWidgetDefinition>();
  public widgetSavedToLibrary = output<{ libraryId: string; widget: GpAnalyticsWidgetDefinition }>();
  public datasetSaved = output<GpSavedDatasetDefinition>();

  protected collapsedGroups = signal<Set<string>>(new Set());
  protected expandedTables = signal<Set<string>>(new Set());
  protected baseTableId = signal<string>('');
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

  protected draggingPayload = signal<DraggedFieldPayload | null>(null);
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

  /** Set of table IDs that currently have at least one field selected in the query. */
  protected selectedTableIds = computed<Set<string>>(() => {
    const ids = new Set<string>();
    const base = this.baseTableId();
    for (const sf of this.selectedFields()) {
      const tid = sf.tableId || base;
      if (tid) {
        ids.add(tid);
      }
    }
    return ids;
  });

  /** Tables eligible for selection: all tables when empty, or active tables + directly joined tables. */
  public enabledTableIds = computed<Set<string>>(() =>
    GpAnalyticsEngine.getEnabledTableIds(this.catalog(), this.selectedTableIds())
  );

  protected activeTable = computed<GpAnalyticsTable | undefined>(() => {
    const base = this.baseTableId();
    if (!base) {
      return undefined;
    }
    return GpAnalyticsEngine.resolveJoinedTable(this.catalog(), base, this.activeJoinIds());
  });

  protected currentQuery = computed<GpAnalyticsQuery>(() => ({
    tableId: this.baseTableId(),
    joinIds: this.activeJoinIds().length > 0 ? this.activeJoinIds() : undefined,
    selectedFields: this.selectedFields(),
    groupBy: this.groupBy(),
    filters: this.filters(),
    sort: this.sortField() ? [{ field: this.sortField(), direction: this.sortDirection() }] : [],
    limit: this.rowLimit() > 0 ? this.rowLimit() : undefined
  }));

  protected tabularResult = computed<GpTabularQueryResult>(() => {
    const tbl = this.activeTable();
    if (!tbl || this.selectedFields().length === 0) {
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
      tableId: this.baseTableId(),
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
      const libs = this.widgetLibraries();
      if (libs.length > 0 && !this.selectedLibraryId()) {
        this.selectedLibraryId.set(libs[0].id);
      }
    });
  }

  public isTableEnabled(tableId: string): boolean {
    return this.enabledTableIds().has(tableId);
  }

  protected isTableExpanded(tableId: string): boolean {
    return this.expandedTables().has(tableId);
  }

  public toggleTableExpand(tableId: string): void {
    this.expandedTables.update((set) => {
      const next = new Set(set);
      if (next.has(tableId)) {
        next.delete(tableId);
      } else {
        next.add(tableId);
      }
      return next;
    });
  }

  /**
   * Computes the resolved column key for a field from `table`:
   * raw `field.field` for the base table, or `<table.id>.<field.field>` for joined tables.
   */
  private resolveColumnKey(table: GpAnalyticsTable, field: GpAnalyticsField): string {
    const base = this.baseTableId();
    if (!base || base === table.id) {
      return field.field;
    }
    return `${table.id}.${field.field}`;
  }

  protected isTableFieldSelected(tableId: string, rawField: string): boolean {
    return this.selectedFields().some(
      (sf) =>
        (sf.tableId === tableId && (sf.field === rawField || sf.field === `${tableId}.${rawField}`)) ||
        (this.baseTableId() === tableId && sf.field === rawField)
    );
  }

  /**
   * Adds a field from `table` to the active dataset, automatically activating the required join link
   * if `table` is directly joined to an already-selected table.
   */
  public addFieldFromTable(table: GpAnalyticsTable, field: GpAnalyticsField): string | null {
    if (!this.isTableEnabled(table.id)) {
      return null;
    }

    if (!this.baseTableId()) {
      this.baseTableId.set(table.id);
      if (!this.datasetName()) {
        this.datasetName.set(`${table.name} Dataset`);
      }
      this.widgetTitle.set(`${table.name} Overview`);
    } else if (table.id !== this.baseTableId()) {
      // Find a direct relation linking any currently selected table to `table.id`
      const activeIds = this.selectedTableIds();
      let foundRelId: string | null = null;
      for (const activeTid of activeIds) {
        const rel = GpAnalyticsEngine.getRelationsForTable(this.catalog(), activeTid).find(
          (r) => r.toTableId === table.id
        );
        if (rel) {
          foundRelId = rel.id;
          break;
        }
      }
      if (foundRelId && !this.activeJoinIds().includes(foundRelId)) {
        this.activeJoinIds.update((ids) => [...ids, foundRelId!]);
      }
    }

    const colKey = this.resolveColumnKey(table, field);
    const label = table.id === this.baseTableId() ? field.label : `${table.name}: ${field.label}`;

    if (!this.selectedFields().some((sf) => sf.field === colKey)) {
      this.selectedFields.update((list) => [
        ...list,
        { field: colKey, tableId: table.id, label, aggregation: 'none' }
      ]);
    }

    this.syncDefaultWidgetMappings(colKey, field);
    this.queryChanged.emit(this.currentQuery());
    return colKey;
  }

  private syncDefaultWidgetMappings(colKey: string, field: GpAnalyticsField): void {
    if (!this.draftFilterField()) {
      this.draftFilterField.set(colKey);
    }
    if (!this.widgetDimension() && (field.dataType === 'string' || field.dataType === 'date')) {
      this.widgetDimension.set(colKey);
    } else if (!this.widgetColumnField() && this.widgetDimension() !== colKey && field.dataType === 'string') {
      this.widgetColumnField.set(colKey);
    }
    if (
      !this.widgetMeasure() &&
      (field.dataType === 'currency' || field.dataType === 'number' || field.dataType === 'percent')
    ) {
      this.widgetMeasure.set(colKey);
      this.widgetAggregation.set('sum');
    } else if (!this.widgetMeasure()) {
      this.widgetMeasure.set(colKey);
      this.widgetAggregation.set('count');
    }
  }

  // --- Drag & Drop Handlers ---

  protected onFieldDragStart(event: DragEvent, table: GpAnalyticsTable, field: GpAnalyticsField): void {
    if (!this.isTableEnabled(table.id)) {
      event.preventDefault();
      return;
    }
    this.draggingPayload.set({ table, field });
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copy';
      event.dataTransfer.setData('text/plain', `${table.id}::${field.field}`);
    }
  }

  protected onFieldDragEnd(): void {
    this.draggingPayload.set(null);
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
    const payload = this.draggingPayload();
    this.dragOverZone.set(null);
    this.draggingPayload.set(null);
    if (!payload || !this.isTableEnabled(payload.table.id)) {
      return;
    }

    const colKey = this.addFieldFromTable(payload.table, payload.field);
    if (!colKey) {
      return;
    }

    if (zone === 'groupBy') {
      if (!this.groupBy().includes(colKey)) {
        this.groupBy.update((list) => [...list, colKey]);
      }
    } else if (zone === 'sort') {
      this.sortField.set(colKey);
    } else if (zone === 'filter') {
      this.draftFilterField.set(colKey);
    }
    this.queryChanged.emit(this.currentQuery());
  }

  // --- Field, Group & Reset Management ---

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

  public toggleField(table: GpAnalyticsTable, field: GpAnalyticsField): void {
    if (this.isTableFieldSelected(table.id, field.field)) {
      const colKey = this.resolveColumnKey(table, field);
      this.removeSelectedField(colKey);
    } else {
      this.addFieldFromTable(table, field);
    }
  }

  public removeSelectedField(colKey: string): void {
    const nextFields = this.selectedFields().filter((f) => f.field !== colKey);
    this.selectedFields.set(nextFields);
    this.groupBy.update((list) => list.filter((g) => g !== colKey));
    if (this.sortField() === colKey) {
      this.sortField.set('');
    }
    if (nextFields.length === 0) {
      this.clearAll();
      return;
    }
    this.queryChanged.emit(this.currentQuery());
  }

  public clearAll(): void {
    this.baseTableId.set('');
    this.activeJoinIds.set([]);
    this.selectedFields.set([]);
    this.groupBy.set([]);
    this.filters.set([]);
    this.sortField.set('');
    this.rowLimit.set(0);
    this.datasetName.set('');
    this.activeSavedDatasetId.set('');
    this.draftFilterField.set('');
    this.widgetDimension.set('');
    this.widgetColumnField.set('');
    this.widgetMeasure.set('');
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
    this.baseTableId.set(q.tableId);
    this.activeSavedDatasetId.set(dataset.id);
    this.datasetName.set(dataset.name);
    this.activeJoinIds.set(q.joinIds ? [...q.joinIds] : []);
    this.selectedFields.set(q.selectedFields ? [...q.selectedFields] : []);
    this.groupBy.set(q.groupBy ? [...q.groupBy] : []);
    this.filters.set(q.filters ? [...q.filters] : []);
    if (q.sort && q.sort.length > 0) {
      this.sortField.set(q.sort[0].field);
      this.sortDirection.set(q.sort[0].direction);
    } else {
      this.sortField.set('');
    }
    this.rowLimit.set(q.limit ?? 0);
    this.expandedTables.set(new Set([q.tableId]));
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
    return (
      this.selectedFields().find((sf) => sf.field === fieldName)?.label ??
      this.activeTable()?.fields.find((f) => f.field === fieldName)?.label ??
      fieldName
    );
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

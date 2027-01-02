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
import { FormsModule } from '@angular/forms';
import {
  GpButton,
  GpChip,
  GpEmptyState,
  GpIcon,
  GpInputNumber,
  GpInputText,
  GpLabel,
  GpSelect,
  GpSelectItem,
  GpTag
} from '@generatedpixel/gp-ui';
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
  imports: [
    FormsModule,
    GpButton,
    GpChip,
    GpEmptyState,
    GpIcon,
    GpInputNumber,
    GpInputText,
    GpLabel,
    GpSelect,
    GpTag,
    GpAnalyticsWidget
  ],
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
              <gp-icon [name]="isGroupExpanded(group) ? 'chevron-down' : 'chevron-right'" size="0.8em" />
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
                      <span class="gp-analytics-tree-table__label">
                        <gp-icon [name]="isTableExpanded(tbl.id) ? 'chevron-down' : 'chevron-right'" size="0.75em" />
                        <gp-icon name="table" size="0.85em" />
                        <span>{{ tbl.name }}</span>
                      </span>
                      <span class="gp-analytics-tree-table__count">
                        @if (!isTableEnabled(tbl.id)) {
                          <gp-icon name="lock" size="0.8em" />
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
                            <gp-tag [value]="typeLabel(f.dataType)" severity="secondary" size="sm" />
                            <gp-button
                              size="sm"
                              [icon]="isTableFieldSelected(tbl.id, f.field) ? 'check' : 'plus'"
                              [iconOnly]="true"
                              [severity]="isTableFieldSelected(tbl.id, f.field) ? 'primary' : 'secondary'"
                              [variant]="isTableFieldSelected(tbl.id, f.field) ? 'filled' : 'outlined'"
                              [disabled]="!isTableEnabled(tbl.id)"
                              [ariaLabel]="(isTableFieldSelected(tbl.id, f.field) ? 'Remove ' : 'Add ') + f.label"
                              (onClickEvent)="toggleField(tbl, f)"
                            />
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
              <gp-input-text
                size="sm"
                placeholder="Dataset name..."
                ariaLabel="Dataset name"
                [ngModel]="datasetName()"
                (ngModelChange)="datasetName.set($event ?? '')"
              />
              <gp-button
                label="Save Dataset"
                size="sm"
                severity="primary"
                [disabled]="selectedFields().length === 0"
                (onClickEvent)="saveCurrentDataset()"
              />
              <gp-button
                label="Clear"
                size="sm"
                severity="secondary"
                variant="outlined"
                [disabled]="selectedFields().length === 0"
                (onClickEvent)="clearAll()"
              />
              <gp-button
                label="CSV"
                icon="download"
                size="sm"
                severity="secondary"
                variant="outlined"
                [disabled]="selectedFields().length === 0"
                (onClickEvent)="exportTabularCsv()"
              />
            </div>
          </div>

          <!-- Saved Datasets Bar -->
          @if (savedDatasets().length > 0) {
            <div class="gp-analytics-saved-bar">
              <span class="gp-analytics-mini-label">Saved Datasets:</span>
              @for (ds of savedDatasets(); track ds.id) {
                <gp-button
                  [label]="ds.name"
                  icon="table"
                  size="sm"
                  [rounded]="true"
                  [severity]="activeSavedDatasetId() === ds.id ? 'primary' : 'secondary'"
                  [variant]="activeSavedDatasetId() === ds.id ? 'filled' : 'outlined'"
                  (onClickEvent)="loadDataset(ds)"
                />
              }
            </div>
          }

          <!-- Live Tabular Output -->
          <div class="gp-analytics-tabular-wrap">
            @if (selectedFields().length === 0) {
              <div class="gp-analytics-empty-state">
                <gp-empty-state
                  icon="table"
                  title="Start building your dataset"
                  message="Expand any table on the left and drag fields into the Configure Fields panel on the right (or click +). Once you pick a field, directly joined tables stay unlocked while unlinked tables automatically disable."
                />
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
                            <gp-tag [value]="col.aggregation" severity="info" size="sm" />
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
                    <gp-select
                      size="sm"
                      ariaLabel="Target widget library"
                      [options]="widgetLibraryOptions()"
                      [ngModel]="selectedLibraryId()"
                      (ngModelChange)="selectedLibraryId.set($event)"
                    />
                  }
                  <gp-button
                    label="Save to Library"
                    icon="plus"
                    size="sm"
                    severity="primary"
                    (onClickEvent)="emitWidget()"
                  />
                </div>
              </div>

              <div class="gp-analytics-widget-form">
                <div class="gp-analytics-query-group">
                  <gp-label for="gp-w-title" text="Widget Title" size="sm" />
                  <gp-input-text
                    inputId="gp-w-title"
                    size="sm"
                    [fluid]="true"
                    [ngModel]="widgetTitle()"
                    (ngModelChange)="widgetTitle.set($event ?? '')"
                  />
                </div>

                <div class="gp-analytics-query-group">
                  <gp-label for="gp-w-kind" text="Visualization" size="sm" />
                  <gp-select
                    inputId="gp-w-kind"
                    size="sm"
                    [fluid]="true"
                    [options]="widgetKindOptions"
                    [ngModel]="widgetKind()"
                    (ngModelChange)="widgetKind.set($event)"
                  />
                </div>

                @if (widgetKind() !== 'table') {
                  <div class="gp-analytics-query-group">
                    <gp-label for="gp-w-dim" text="Dimension" size="sm" />
                    <gp-select
                      inputId="gp-w-dim"
                      size="sm"
                      [fluid]="true"
                      [options]="selectedFieldOptions()"
                      [ngModel]="widgetDimension()"
                      (ngModelChange)="widgetDimension.set($event)"
                    />
                  </div>

                  @if (widgetKind() === 'pivot') {
                    <div class="gp-analytics-query-group">
                      <gp-label for="gp-w-col" text="Pivot Column" size="sm" />
                      <gp-select
                        inputId="gp-w-col"
                        size="sm"
                        [fluid]="true"
                        [options]="selectedFieldOptions()"
                        [ngModel]="widgetColumnField()"
                        (ngModelChange)="widgetColumnField.set($event)"
                      />
                    </div>
                  }

                  <div class="gp-analytics-query-group">
                    <gp-label for="gp-w-measure" text="Measure" size="sm" />
                    <gp-select
                      inputId="gp-w-measure"
                      size="sm"
                      [fluid]="true"
                      [options]="selectedFieldOptions()"
                      [ngModel]="widgetMeasure()"
                      (ngModelChange)="widgetMeasure.set($event)"
                    />
                  </div>

                  <div class="gp-analytics-query-group">
                    <gp-label for="gp-w-agg" text="Aggregation" size="sm" />
                    <gp-select
                      inputId="gp-w-agg"
                      size="sm"
                      [fluid]="true"
                      [options]="widgetAllowedAggOptions()"
                      [ngModel]="widgetAggregation()"
                      (ngModelChange)="widgetAggregation.set($event)"
                    />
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
                  <gp-button
                    size="sm"
                    variant="text"
                    severity="secondary"
                    icon="chevron-up"
                    [iconOnly]="true"
                    [disabled]="idx === 0"
                    ariaLabel="Move column up"
                    (onClickEvent)="moveSelectedField(idx, -1)"
                  />
                  <gp-button
                    size="sm"
                    variant="text"
                    severity="secondary"
                    icon="chevron-down"
                    [iconOnly]="true"
                    [disabled]="idx === selectedFields().length - 1"
                    ariaLabel="Move column down"
                    (onClickEvent)="moveSelectedField(idx, 1)"
                  />
                  <gp-button
                    size="sm"
                    variant="text"
                    severity="danger"
                    icon="times"
                    [iconOnly]="true"
                    ariaLabel="Remove column"
                    (onClickEvent)="removeSelectedField(sf.field)"
                  />
                </div>
              </div>
              <gp-select
                size="sm"
                [fluid]="true"
                [ariaLabel]="'Aggregation for ' + (sf.label || sf.field)"
                [options]="getAllowedAggOptions(sf.field)"
                [ngModel]="sf.aggregation || 'none'"
                (ngModelChange)="setFieldAggregation(sf.field, $event)"
              />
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
              <gp-chip
                [label]="getFieldLabel(gf)"
                [removable]="true"
                (onRemove)="toggleGroupBy(gf)"
              />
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
            <gp-select
              class="gp-analytics-flex-1"
              size="sm"
              [fluid]="true"
              ariaLabel="Sort field"
              [options]="sortFieldOptions()"
              [ngModel]="sortField()"
              (ngModelChange)="sortField.set($event ?? '')"
            />
            <gp-button
              size="sm"
              severity="secondary"
              variant="outlined"
              [label]="sortDirection().toUpperCase()"
              [disabled]="!sortField()"
              (onClickEvent)="sortDirection.set(sortDirection() === 'asc' ? 'desc' : 'asc')"
            />
          </div>
          <div class="gp-analytics-inline-row" style="margin-top: 0.4rem">
            <gp-label for="gp-designer-limit" text="Limit:" size="sm" />
            <gp-input-number
              inputId="gp-designer-limit"
              size="sm"
              [min]="0"
              [max]="1000"
              [ngModel]="rowLimit()"
              (ngModelChange)="rowLimit.set($event ?? 0)"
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
          <gp-select
            size="sm"
            [fluid]="true"
            ariaLabel="Filter field"
            placeholder="Select field..."
            [disabled]="selectedFields().length === 0"
            [options]="selectedFieldOptions()"
            [ngModel]="draftFilterField()"
            (ngModelChange)="draftFilterField.set($event ?? '')"
          />
          <div class="gp-analytics-inline-row" style="margin-top: 0.35rem">
            <gp-select
              size="sm"
              ariaLabel="Filter operator"
              [disabled]="selectedFields().length === 0"
              [options]="filterOperatorOptions"
              [ngModel]="draftFilterOp()"
              (ngModelChange)="draftFilterOp.set($event)"
            />
            <gp-input-text
              class="gp-analytics-flex-1"
              size="sm"
              [fluid]="true"
              placeholder="Value..."
              ariaLabel="Filter value"
              [disabled]="selectedFields().length === 0"
              [ngModel]="draftFilterValue()"
              (ngModelChange)="draftFilterValue.set($event ?? '')"
            />
            <gp-button
              icon="plus"
              [iconOnly]="true"
              size="sm"
              severity="primary"
              ariaLabel="Add filter"
              [disabled]="selectedFields().length === 0"
              (onClickEvent)="addFilter()"
            />
          </div>
          @if (filters().length > 0) {
            <div class="gp-analytics-pill-list" style="margin-top: 0.4rem">
              @for (fl of filters(); track $index) {
                <gp-chip
                  [label]="getFieldLabel(fl.field) + ' ' + fl.operator + ' ' + fl.value"
                  [removable]="true"
                  (onRemove)="removeFilter($index)"
                />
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
      .gp-analytics-tree-table__label {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
      }
      .gp-analytics-tree-table__count {
        font-size: 0.72rem;
        opacity: 0.75;
        display: inline-flex;
        align-items: center;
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
      .gp-analytics-flex-1 {
        flex: 1;
        min-width: 0;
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

  protected readonly widgetKindOptions: GpSelectItem<GpAnalyticsWidgetKind>[] = [
    { label: 'KPI Metric Card', value: 'kpi' },
    { label: 'Bar Chart', value: 'bar' },
    { label: 'Horizontal Bar Chart', value: 'horizontal-bar' },
    { label: 'Line Chart', value: 'line' },
    { label: 'Donut Chart', value: 'donut' },
    { label: 'Pivot Matrix', value: 'pivot' },
    { label: 'Tabular Report', value: 'table' }
  ];

  protected readonly filterOperatorOptions: GpSelectItem<GpAnalyticsFilter['operator']>[] = [
    { label: '=', value: 'eq' },
    { label: '!=', value: 'neq' },
    { label: 'Contains', value: 'contains' },
    { label: '>', value: 'gt' },
    { label: '>=', value: 'gte' },
    { label: '<', value: 'lt' },
    { label: '<=', value: 'lte' }
  ];

  protected widgetLibraryOptions = computed<GpSelectItem<string>[]>(() =>
    this.widgetLibraries().map((lib) => ({ label: `Library: ${lib.name}`, value: lib.id }))
  );

  protected selectedFieldOptions = computed<GpSelectItem<string>[]>(() =>
    this.selectedFields().map((sf) => ({ label: sf.label || sf.field, value: sf.field }))
  );

  protected sortFieldOptions = computed<GpSelectItem<string>[]>(() => [
    { label: 'No Sorting', value: '' },
    ...this.tabularResult().columns.map((col) => ({ label: col.label, value: col.field }))
  ]);

  protected widgetAllowedAggOptions = computed<GpSelectItem<Exclude<GpAggregationType, 'none'>>[]>(() =>
    this.widgetAllowedAggs().map((agg) => ({ label: agg, value: agg }))
  );

  protected getAllowedAggOptions(fieldName: string): GpSelectItem<GpAggregationType>[] {
    return this.getAllowedAggs(fieldName).map((agg) => ({
      label: agg === 'none' ? 'Raw Value' : `Agg: ${agg}`,
      value: agg
    }));
  }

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

import { GpBase } from '../../../base/gp-base';
import {
  Component,
  input,
  model,
  output,
  contentChildren,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  signal,
  computed,
  effect,
  inject,
  ElementRef,
  DOCUMENT
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GpIcon } from '../../../icons/icon';
import { GpColumn } from '../column/column';
import { GpPaginator, GpPageState } from '../paginator/paginator';
import { GpCheckbox } from '../../form/checkbox/checkbox';
import { GpRadioButton } from '../../form/radio-button/radio-button';
import { GpInputText } from '../../form/input-text/input-text';
import { ObjectUtils } from '../../../utils/object-utils';
import { GpTranslationService } from '../../../config/gp-config.service';
import { GpReactiveDataSource } from '../../../data/gp-data-source';
import { GpPlatformService } from '../../../services/platform.service';
import { GpLiveAnnouncerService } from '../../../services/live-announcer.service';

export type GpSelectionMode = 'single' | 'multiple' | null;
export type GpTableAutoSizeStrategy = 'fit' | 'content';

@Component({
  selector: 'gp-table',
  imports: [NgTemplateOutlet, FormsModule, GpIcon, GpPaginator, GpCheckbox, GpRadioButton, GpInputText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './table.html',
  styleUrl: './table.scss'
})
export class GpTable extends GpBase {
  private readonly hostEl = inject(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly platform = inject(GpPlatformService);
  private readonly liveAnnouncer = inject(GpLiveAnnouncerService);
  private textMeasureCtx: CanvasRenderingContext2D | null = null;

  public columns = contentChildren(GpColumn);

  public value = input<any[] | GpReactiveDataSource<any[]>>([]);

  protected resolvedValue = computed<any[]>(() => {
    const val = this.value();
    if (val instanceof GpReactiveDataSource) {
      return val.data() ?? [];
    }
    return Array.isArray(val) ? val : [];
  });

  public paginator = input<boolean>(false);
  public rows = model<number>(10);
  public rowsPerPageOptions = input<number[]>([5, 10, 25, 50]);
  public stripedRows = input<boolean>(false);
  public showGridlines = input<boolean>(false);
  public size = input<'sm' | 'md' | 'lg'>('md');
  public scrollHeight = input<string>('');
  /** Enable built-in DOM virtual scrolling for 10,000+ row datasets */
  public virtualScroll = input<boolean>(false);
  /** Fixed row height in pixels used when virtualScroll is enabled */
  public virtualRowHeight = input<number>(48);
  /** Number of extra buffer rows rendered above and below the viewport */
  public virtualOverscan = input<number>(6);
  /** Automatically compute optimal column widths from header + sampled row content */
  public autoSizeColumns = input<boolean>(false);
  /**
   * Controls how auto-sizing allocates widths relative to the table container:
   * - `'fit'` (default): reserves exact widths for compact/fixed/frozen/action columns first,
   *   then flexes remaining columns (`fill` & inputs) to fit inside the container width.
   * - `'content'`: sizes each column independently to its content width (scrolls horizontally if wider).
   */
  public autoSizeStrategy = input<GpTableAutoSizeStrategy>('fit');
  /** Allow dragging column header borders to resize, and double-click to auto-fit */
  public resizableColumns = input<boolean>(false);
  public selectionMode = input<GpSelectionMode>(null);
  public selection = model<any>(null);
  public dataKey = input<string>('id');
  public rowExpansion = input<boolean>(false);
  public globalFilterFields = input<string[]>([]);
  public globalFilterPlaceholder = input<string>('Global search...');
  public captionTemplate = input<any>(undefined);
  public showColumnChooser = input<boolean>(false);
  public exportable = input<boolean>(false);
  public exportFilename = input<string>('export');

  public onRowSelect = output<{ data: any; originalEvent: Event }>();
  public onRowUnselect = output<{ data: any; originalEvent: Event }>();
  public onSort = output<{ field: string; order: number }>();
  public onPage = output<GpPageState>();

  protected sortField = signal<string>('');
  protected sortOrder = signal<number>(1);
  protected first = signal<number>(0);
  protected globalFilterText = signal<string>('');
  protected columnFilters = signal<Record<string, string>>({});
  protected expandedRows = signal<Set<any>>(new Set());
  protected hiddenColumnFields = signal<Set<string>>(new Set());
  protected columnChooserOpen = signal<boolean>(false);
  protected virtualScrollTop = signal<number>(0);
  protected virtualViewportHeight = signal<number>(420);
  protected computedColumnWidths = signal<Record<string, string>>({});
  private dataRevision = signal<number>(0);
  private manuallyResized = false;

  constructor() {
    super();
    effect((onCleanup) => {
      const enabled = this.autoSizeColumns();
      const strategy = this.autoSizeStrategy();
      const cols = this.columns();
      const rows = this.resolvedValue();
      if (enabled && strategy && cols.length > 0 && rows.length >= 0 && this.platform.isBrowser) {
        let rafId: number | null = null;
        let resizeRafId: number | null = null;
        let resizeObserver: ResizeObserver | null = null;

        queueMicrotask(() => {
          this.runAutoSize();
          if (typeof requestAnimationFrame === 'function') {
            rafId = requestAnimationFrame(() => this.runAutoSize());
          }
          if (typeof ResizeObserver !== 'undefined') {
            const wrapper = this.hostEl.nativeElement?.querySelector('.gp-table__wrapper') as HTMLElement | null;
            if (wrapper) {
              let lastWidth = wrapper.clientWidth;
              resizeObserver = new ResizeObserver((entries) => {
                if (this.manuallyResized) {
                  return;
                }
                const nextWidth = Math.round(entries[0]?.contentRect.width ?? wrapper.clientWidth);
                if (Math.abs(nextWidth - lastWidth) >= 2) {
                  lastWidth = nextWidth;
                  if (resizeRafId !== null && typeof cancelAnimationFrame === 'function') {
                    cancelAnimationFrame(resizeRafId);
                  }
                  if (typeof requestAnimationFrame === 'function') {
                    resizeRafId = requestAnimationFrame(() => this.runAutoSize());
                  } else {
                    this.runAutoSize();
                  }
                }
              });
              resizeObserver.observe(wrapper);
            }
          }
        });

        onCleanup(() => {
          if (rafId !== null && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(rafId);
          }
          if (resizeRafId !== null && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(resizeRafId);
          }
          resizeObserver?.disconnect();
        });
      }
    });
  }

  protected hasColumnFilters = computed<boolean>(() =>
    this.visibleColumns().some((c) => c.filterable() || Boolean(c.filterTemplate()))
  );

  protected effectiveScrollHeight = computed<string>(() => {
    if (this.scrollHeight()) {
      return this.scrollHeight();
    }
    return this.virtualScroll() ? '420px' : '';
  });

  protected visibleColumns = computed<GpColumn[]>(() => {
    const cols = this.columns() || [];
    const hidden = this.hiddenColumnFields();
    return cols.filter((col) => {
      const key = col.field() || col.header();
      if (hidden.has(key)) {
        return false;
      }
      return !col.hidden();
    });
  });

  protected hasToolbar = computed<boolean>(
    () =>
      this.globalFilterFields().length > 0 ||
      Boolean(this.captionTemplate()) ||
      this.showColumnChooser() ||
      this.exportable()
  );

  public resolveFieldData(data: any, field: string): any {
    return ObjectUtils.resolveFieldData(data, field);
  }

  public rowTrackBy(row: any, index: number): any {
    const key = this.dataKey();
    return key ? (row[key] ?? index) : index;
  }

  protected filteredRows = computed<any[]>(() => {
    this.dataRevision();
    let rows = this.resolvedValue();
    const q = this.globalFilterText().toLowerCase().trim();
    const fields = this.globalFilterFields();
    if (q && fields.length > 0) {
      rows = rows.filter((row) => {
        return fields.some((field) => {
          const val = this.resolveFieldData(row, field);
          return val != null && String(val).toLowerCase().includes(q);
        });
      });
    }

    const colFilters = this.columnFilters();
    const activeFilterEntries = Object.entries(colFilters).filter(([, v]) => v.trim().length > 0);
    if (activeFilterEntries.length > 0) {
      const colsByField = new Map(this.visibleColumns().map((c) => [c.field(), c]));
      rows = rows.filter((row) =>
        activeFilterEntries.every(([field, rawQuery]) => {
          const col = colsByField.get(field);
          const rawVal = col?.sortBy() ? col.sortBy()!(row) : this.resolveFieldData(row, field);
          const strVal = rawVal == null ? '' : String(rawVal).toLowerCase();
          const query = rawQuery.toLowerCase().trim();
          const mode = col?.filterMatchMode() ?? 'contains';
          switch (mode) {
            case 'startsWith':
              return strVal.startsWith(query);
            case 'endsWith':
              return strVal.endsWith(query);
            case 'equals':
              return strVal === query;
            case 'gt':
              return Number(rawVal) > Number(query);
            case 'lt':
              return Number(rawVal) < Number(query);
            default:
              return strVal.includes(query);
          }
        })
      );
    }

    return rows;
  });

  protected sortedRows = computed<any[]>(() => {
    let rows = [...this.filteredRows()];
    const field = this.sortField();
    const order = this.sortOrder();

    if (field) {
      const sortCol = this.columns().find((c) => c.field() === field);
      const extractor = sortCol?.sortBy();

      rows.sort((a, b) => {
        const val1 = extractor ? extractor(a) : this.resolveFieldData(a, field);
        const val2 = extractor ? extractor(b) : this.resolveFieldData(b, field);
        if (val1 == null && val2 != null) {
          return -1 * order;
        }
        if (val1 != null && val2 == null) {
          return 1 * order;
        }
        if (val1 == null && val2 == null) {
          return 0;
        }
        if (val1 instanceof Date && val2 instanceof Date) {
          return (val1.getTime() - val2.getTime()) * order;
        }
        if (typeof val1 === 'boolean' && typeof val2 === 'boolean') {
          return (Number(val1) - Number(val2)) * order;
        }
        if (typeof val1 === 'string' && typeof val2 === 'string') {
          return val1.localeCompare(val2) * order;
        }
        return (val1 < val2 ? -1 : val1 > val2 ? 1 : 0) * order;
      });
    }
    return rows;
  });

  protected virtualWindow = computed(() => {
    const rows = this.sortedRows();
    const total = rows.length;
    if (!this.virtualScroll() || this.paginator() || total === 0) {
      return { start: 0, end: total, topSpacerPx: 0, bottomSpacerPx: 0 };
    }
    const rowH = Math.max(24, this.virtualRowHeight());
    const overscan = Math.max(1, this.virtualOverscan());
    const scrollTop = this.virtualScrollTop();
    const viewportH = Math.max(rowH * 4, this.virtualViewportHeight());

    const start = Math.max(0, Math.floor(scrollTop / rowH) - overscan);
    const visibleCount = Math.ceil(viewportH / rowH) + overscan * 2;
    const end = Math.min(total, start + visibleCount);

    return {
      start,
      end,
      topSpacerPx: start * rowH,
      bottomSpacerPx: Math.max(0, (total - end) * rowH)
    };
  });

  protected displayedRows = computed<any[]>(() => {
    const rows = this.sortedRows();
    if (this.paginator()) {
      const start = this.first();
      return rows.slice(start, start + this.rows());
    }
    if (this.virtualScroll()) {
      const win = this.virtualWindow();
      return rows.slice(win.start, win.end);
    }
    return rows;
  });

  protected totalRecordsCount = computed(() => this.filteredRows().length);

  protected totalColumnsCount = computed(() => {
    let count = this.visibleColumns().length;
    if (this.rowExpansion()) {
      count++;
    }
    if (this.selectionMode()) {
      count++;
    }
    return count;
  });

  public sort(field: string): void {
    let nextOrder = 1;
    if (this.sortField() === field) {
      nextOrder = this.sortOrder() === 1 ? -1 : 1;
    }
    this.sortField.set(field);
    this.sortOrder.set(nextOrder);
    this.onSort.emit({ field, order: nextOrder });
  }

  public isRowSelected(row: any): boolean {
    const sel = this.selection();
    if (!sel) {
      return false;
    }
    const mode = this.selectionMode();
    const key = this.dataKey();
    if (mode === 'single') {
      return ObjectUtils.equals(sel, row, key);
    }
    if (mode === 'multiple' && Array.isArray(sel)) {
      return sel.some((r) => ObjectUtils.equals(r, row, key));
    }
    return false;
  }

  public isAllSelected(): boolean {
    const rows = this.displayedRows();
    const sel = this.selection();
    if (!rows.length || !Array.isArray(sel)) {
      return false;
    }
    return rows.every((r) => this.isRowSelected(r));
  }

  public toggleSelectAll(): void {
    const rows = this.displayedRows();
    const sel = this.selection();
    const key = this.dataKey();
    let next: any[];
    if (this.isAllSelected()) {
      next = (sel || []).filter((s: any) => !rows.some((r) => ObjectUtils.equals(r, s, key)));
    } else {
      const current = Array.isArray(sel) ? sel : [];
      const newItems = rows.filter((r) => !this.isRowSelected(r));
      next = [...current, ...newItems];
    }
    this.selection.set(next);
  }

  public toggleRowSelection(row: any): void {
    const sel = this.selection();
    const key = this.dataKey();
    let current = Array.isArray(sel) ? [...sel] : [];
    if (this.isRowSelected(row)) {
      current = current.filter((r) => !ObjectUtils.equals(r, row, key));
      this.onRowUnselect.emit({ data: row, originalEvent: new CustomEvent('unselect') });
    } else {
      current.push(row);
      this.onRowSelect.emit({ data: row, originalEvent: new CustomEvent('select') });
    }
    this.selection.set(current);
  }

  public selectSingleRow(row: any): void {
    this.selection.set(row);
    this.onRowSelect.emit({ data: row, originalEvent: new CustomEvent('select') });
  }

  public onRowClick(row: any, event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (
      target?.closest(
        'input, textarea, select, button, a, label, [role="switch"], [role="combobox"], [role="listbox"], .gp-select, .gp-switch, .gp-checkbox, .gp-split-button, .gp-menu'
      )
    ) {
      return;
    }
    if (this.selectionMode() === 'single') {
      this.selectSingleRow(row);
    }
  }

  /**
   * Re-evaluate active filters and sorting after in-place cell mutations.
   */
  public refresh(): void {
    this.dataRevision.update((v) => v + 1);
  }

  public setColumnFilter(field: string, value: string): void {
    this.columnFilters.update((curr) => ({ ...curr, [field]: value }));
    this.first.set(0);
    this.virtualScrollTop.set(0);
  }

  public getColumnFilter(field: string): string {
    return this.columnFilters()[field] ?? '';
  }

  protected onVirtualScroll(event: Event): void {
    if (!this.virtualScroll()) {
      return;
    }
    const el = event.target as HTMLElement;
    this.virtualScrollTop.set(el.scrollTop);
    if (el.clientHeight > 0 && el.clientHeight !== this.virtualViewportHeight()) {
      this.virtualViewportHeight.set(el.clientHeight);
    }
  }

  public getColumnKey(col: GpColumn): string {
    return col.field() || col.header();
  }

  public getColumnWidth(col: GpColumn): string | null {
    const key = this.getColumnKey(col);
    const computed = this.computedColumnWidths()[key];
    if (computed !== undefined) {
      return computed || null;
    }
    return col.width() || null;
  }

  /**
   * Computes a definite table width (`max(100%, <sum>px)`) when fixed layout is active
   * so columns never crush and cell content never overflows past the table or sticky header.
   */
  protected tableWidthStyle = computed<string | null>(() => {
    if (!this.autoSizeColumns() && !this.resizableColumns()) {
      return null;
    }
    const cols = this.visibleColumns();
    if (cols.length === 0) {
      return null;
    }
    let total = 0;
    if (this.rowExpansion()) {
      total += 44;
    }
    if (this.selectionMode()) {
      total += 44;
    }
    for (const col of cols) {
      const w = this.getColumnWidth(col);
      if (w && w.endsWith('px')) {
        total += this.parsePx(w, 120);
      } else {
        total += this.parsePx(col.minWidth(), 180);
      }
    }
    return total > 0 ? `max(100%, ${Math.round(total)}px)` : null;
  });

  /**
   * Automatically computes optimal column widths based on header text, sampled row values,
   * rendered interactive controls (checkboxes/switches become super compact), and — in `'fit'`
   * strategy — the available container width so action/frozen columns remain visible.
   */
  public runAutoSize(): void {
    const cols = this.visibleColumns();
    if (cols.length === 0) {
      return;
    }
    this.manuallyResized = false;

    const specs = cols.map((col, idx) => this.analyzeColumnSizing(col, idx));
    const wrapperEl = this.hostEl.nativeElement?.querySelector('.gp-table__wrapper') as HTMLElement | null;
    const availableWidth = wrapperEl?.clientWidth ?? 0;

    // Pure content mode or non-layout environment (SSR / JSDOM / hidden container)
    if (this.autoSizeStrategy() === 'content' || availableWidth <= 0) {
      const next: Record<string, string> = {};
      for (const s of specs) {
        if (s.explicitWidth) {
          next[s.key] = s.explicitWidth;
        } else if (!s.isFill && !s.leaveAutoFlexible) {
          next[s.key] = `${s.idealW}px`;
        }
      }
      this.computedColumnWidths.set(next);
      return;
    }

    // Container-fit 2-pass budget:
    // Pass 1: reserve exact widths for protected columns (fixed, compact, frozen, action/button).
    // Pass 2: distribute remaining width across flexible & fill columns so Actions never hide.
    const chromeColsPx = (this.rowExpansion() ? 44 : 0) + (this.selectionMode() ? 44 : 0);
    const budgetPx = Math.max(0, availableWidth - chromeColsPx - 2);

    const next: Record<string, string> = {};
    let reservedPx = 0;
    const flexSpecs: typeof specs = [];

    for (const s of specs) {
      if (s.explicitWidth) {
        next[s.key] = s.explicitWidth;
        reservedPx += this.parsePx(s.explicitWidth, s.idealW);
      } else if (s.isProtected) {
        next[s.key] = `${s.idealW}px`;
        reservedPx += s.idealW;
      } else {
        flexSpecs.push(s);
      }
    }

    if (flexSpecs.length > 0) {
      const remainingPx = budgetPx - reservedPx;
      const idealFlexSum = flexSpecs.reduce((sum, s) => sum + s.idealW, 0);
      const minFlexSum = flexSpecs.reduce((sum, s) => sum + s.minW, 0);

      if (idealFlexSum <= remainingPx) {
        // Plenty of room: give non-fill columns their ideal width and let fill columns absorb extra space
        const fillSpecs = flexSpecs.filter((s) => s.isFill);
        const nonFillSpecs = flexSpecs.filter((s) => !s.isFill);
        let usedNonFill = 0;
        for (const s of nonFillSpecs) {
          next[s.key] = `${s.idealW}px`;
          usedNonFill += s.idealW;
        }
        if (fillSpecs.length > 0) {
          const leftover = Math.max(0, remainingPx - usedNonFill);
          const each = Math.floor(leftover / fillSpecs.length);
          for (const s of fillSpecs) {
            next[s.key] = `${Math.max(s.minW, Math.min(s.maxW, each))}px`;
          }
        }
      } else if (remainingPx >= minFlexSum) {
        // Tight container: smoothly compress flexible/fill columns between minW and idealW so everything fits
        const extraPool = remainingPx - minFlexSum;
        const shrinkableTotal = flexSpecs.reduce((sum, s) => sum + Math.max(0, s.idealW - s.minW), 0);
        for (const s of flexSpecs) {
          const share = shrinkableTotal > 0 ? Math.max(0, s.idealW - s.minW) / shrinkableTotal : 1 / flexSpecs.length;
          const allocated = Math.floor(s.minW + extraPool * share);
          next[s.key] = `${Math.max(s.minW, allocated)}px`;
        }
      } else {
        // Very narrow viewport: clamp flex columns to minW and allow horizontal scrolling inside wrapper
        for (const s of flexSpecs) {
          next[s.key] = `${s.minW}px`;
        }
      }
    }

    this.computedColumnWidths.set(next);
  }

  /**
   * Auto-fits a single column to its content width (also triggered on header divider double-click).
   */
  public autoSizeColumn(fieldOrKey: string): void {
    const cols = this.visibleColumns();
    const idx = cols.findIndex((c) => this.getColumnKey(c) === fieldOrKey);
    if (idx === -1) {
      return;
    }
    const spec = this.analyzeColumnSizing(cols[idx], idx, true);
    this.computedColumnWidths.update((curr) => ({ ...curr, [fieldOrKey]: `${spec.idealW}px` }));
  }

  /**
   * Clears all auto-sized or manually resized column widths.
   */
  public resetColumnWidths(): void {
    this.manuallyResized = false;
    this.computedColumnWidths.set({});
  }

  public onColumnResizeStart(event: PointerEvent, col: GpColumn): void {
    event.preventDefault();
    event.stopPropagation();

    const th = (event.target as HTMLElement).closest('th');
    if (!th) {
      return;
    }
    this.manuallyResized = true;
    const key = this.getColumnKey(col);
    const startX = event.clientX;
    const startWidth = th.getBoundingClientRect().width || 120;
    const minW = this.parsePx(col.minWidth(), 48);
    const maxW = this.parsePx(col.maxWidth(), 640);

    const onMove = (e: PointerEvent) => {
      const nextWidth = Math.max(minW, Math.min(maxW, Math.round(startWidth + (e.clientX - startX))));
      this.computedColumnWidths.update((curr) => ({ ...curr, [key]: `${nextWidth}px` }));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  public onColumnResizeDblClick(event: MouseEvent, col: GpColumn): void {
    event.preventDefault();
    event.stopPropagation();
    this.autoSizeColumn(this.getColumnKey(col));
  }

  private analyzeColumnSizing(
    col: GpColumn,
    visibleIdx: number,
    forceFit = false
  ): {
    key: string;
    explicitWidth: string;
    isProtected: boolean;
    isFill: boolean;
    leaveAutoFlexible: boolean;
    minW: number;
    maxW: number;
    idealW: number;
  } {
    const key = this.getColumnKey(col);
    const mode = col.sizeMode();
    const explicitWidth = col.width() && (mode === 'fixed' || mode === 'auto') ? col.width() : '';
    const isFill = mode === 'fill' && !forceFit;

    const headerText = col.header() || col.field() || '';
    const headerPx = this.measureTextPx(headerText, true) + (col.sortable() ? 26 : 0) + 28;
    const maxW = this.parsePx(col.maxWidth(), isFill ? 640 : 420);

    if (mode === 'compact') {
      const minW = this.parsePx(col.minWidth(), 52);
      const idealW = Math.round(Math.max(minW, Math.min(maxW, Math.max(headerPx, 58))));
      return { key, explicitWidth, isProtected: true, isFill: false, leaveAutoFlexible: false, minW, maxW, idealW };
    }

    // Inspect first rendered cell in DOM for interactive control type (checkbox, switch, input, button)
    const sampleCell = this.getFirstBodyCellForColumn(visibleIdx);
    const cellPadX = this.getCellHorizontalPadding(sampleCell);
    const compactControlEl = sampleCell
      ? ((sampleCell.querySelector(
          '.gp-checkbox, .gp-switch, [role="switch"], input[type="checkbox"], input[type="radio"], .gp-button--icon-only'
        ) as HTMLElement | null) ?? null)
      : null;
    const isCompactControl = Boolean(
      compactControlEl &&
        !sampleCell?.querySelector('input[type="text"], input[type="number"], textarea, .gp-select')
    );

    const rows = this.filteredRows().slice(0, 50);
    const field = col.field();
    const extractor = col.sortBy();
    const sampledValues = field ? rows.map((r) => (extractor ? extractor(r) : this.resolveFieldData(r, field))) : [];
    const allBooleans = sampledValues.length > 0 && sampledValues.every((v) => typeof v === 'boolean' || v == null);

    if (isCompactControl || allBooleans) {
      const minW = this.parsePx(col.minWidth(), 52);
      const controlW = compactControlEl ? Math.max(compactControlEl.getBoundingClientRect().width, 0) : 0;
      const compactPx = Math.max(headerPx, controlW > 0 ? controlW + cellPadX + 8 : 64);
      const idealW = Math.round(Math.max(minW, Math.min(maxW, compactPx)));
      return { key, explicitWidth, isProtected: true, isFill: false, leaveAutoFlexible: false, minW, maxW, idealW };
    }

    // Action button / split-button column
    if (sampleCell && sampleCell.querySelector('.gp-split-button, .gp-button, button')) {
      const minW = this.parsePx(col.minWidth(), 96);
      const hasSplit = Boolean(sampleCell.querySelector('.gp-split-button'));
      const childrenWidth = this.measureChildrenNaturalWidth(sampleCell);
      const fallbackWidth = hasSplit ? 156 : 120;
      const measured = childrenWidth > 0 ? childrenWidth + cellPadX + 12 : Math.max(headerPx, fallbackWidth);
      const idealW = Math.round(Math.max(minW, Math.min(maxW, Math.max(headerPx, measured))));
      return { key, explicitWidth, isProtected: true, isFill: false, leaveAutoFlexible: false, minW, maxW, idealW };
    }

    // Measure sampled text values
    let maxValPx = 0;
    for (const val of sampledValues) {
      if (val != null) {
        const px = this.measureTextPx(String(val), false);
        if (px > maxValPx) {
          maxValPx = px;
        }
      }
    }

    const hasInlineInput = Boolean(
      sampleCell?.querySelector('.gp-input-text, .gp-input-number, .gp-select, input[type="text"], input[type="number"]')
    );
    const chromePad = hasInlineInput ? 68 : 34;
    const rawIdeal = Math.max(headerPx, maxValPx + chromePad);
    const defaultMin = isFill ? 140 : hasInlineInput ? 115 : 64;
    const minW = this.parsePx(col.minWidth(), defaultMin);
    const idealW = Math.round(Math.max(minW, Math.min(maxW, rawIdeal)));
    const isProtected = mode === 'fixed' || Boolean(col.frozen());
    const leaveAutoFlexible = mode === 'auto' && !forceFit && rawIdeal > 260 && !hasInlineInput;

    return { key, explicitWidth, isProtected, isFill, leaveAutoFlexible, minW, maxW, idealW };
  }

  private getFirstBodyCellForColumn(visibleIdx: number): HTMLElement | null {
    const nativeEl = this.hostEl.nativeElement as HTMLElement | null;
    if (!nativeEl) {
      return null;
    }
    const firstRow = nativeEl.querySelector('tbody tr.gp-table__row');
    if (!firstRow) {
      return null;
    }
    let offset = visibleIdx;
    if (this.rowExpansion()) {
      offset++;
    }
    if (this.selectionMode()) {
      offset++;
    }
    const cells = firstRow.querySelectorAll('td');
    return (cells[offset] as HTMLElement) ?? null;
  }

  private measureTextPx(text: string, bold: boolean): number {
    if (!text) {
      return 0;
    }
    try {
      if (!this.textMeasureCtx && this.document?.createElement) {
        const canvas = this.document.createElement('canvas');
        this.textMeasureCtx = canvas.getContext('2d');
      }
      if (this.textMeasureCtx) {
        this.textMeasureCtx.font = `${bold ? '600' : '400'} 14px system-ui, -apple-system, sans-serif`;
        return this.textMeasureCtx.measureText(text).width;
      }
    } catch {
      // Fallback for JSDOM / SSR where Canvas 2D is unavailable
    }
    return text.length * (bold ? 8.5 : 7.8);
  }

  private parsePx(val: string, fallback: number): number {
    if (!val) {
      return fallback;
    }
    const n = parseFloat(val);
    return Number.isFinite(n) ? n : fallback;
  }

  private getCellHorizontalPadding(cell: HTMLElement | null): number {
    if (!cell || typeof getComputedStyle !== 'function') {
      return 32;
    }
    const style = getComputedStyle(cell);
    const pl = parseFloat(style.paddingLeft) || 0;
    const pr = parseFloat(style.paddingRight) || 0;
    return pl + pr || 32;
  }

  private measureChildrenNaturalWidth(cell: HTMLElement): number {
    const children = Array.from(cell.children) as HTMLElement[];
    if (children.length === 0) {
      return 0;
    }
    let total = 0;
    for (const child of children) {
      let w = Math.max(child.getBoundingClientRect().width, child.scrollWidth);
      const inner = child.firstElementChild as HTMLElement | null;
      if (inner) {
        w = Math.max(w, inner.getBoundingClientRect().width, inner.scrollWidth);
      }
      total += w;
    }
    if (children.length > 1) {
      total += (children.length - 1) * 8;
    }
    return total;
  }

  public isRowExpanded(row: any): boolean {
    return this.expandedRows().has(row);
  }

  public toggleRowExpansion(row: any, event: MouseEvent): void {
    event.stopPropagation();
    const set = new Set(this.expandedRows());
    if (set.has(row)) {
      set.delete(row);
    } else {
      set.add(row);
    }
    this.expandedRows.set(set);
  }

  public onPaginationChange(state: GpPageState): void {
    this.first.set(state.first);
    this.rows.set(state.rows);
    this.onPage.emit(state);
  }

  protected onGlobalFilterInput(event: Event): void {
    const q = (event.target as HTMLInputElement).value;
    this.globalFilterText.set(q);
    this.first.set(0);
  }

  public clearGlobalFilter(): void {
    this.globalFilterText.set('');
    this.first.set(0);
  }

  public isColumnVisible(col: GpColumn): boolean {
    const key = col.field() || col.header();
    return !this.hiddenColumnFields().has(key) && !col.hidden();
  }

  public toggleColumnVisibility(col: GpColumn): void {
    if (!col.hideable()) {
      return;
    }
    const key = col.field() || col.header();
    const next = new Set(this.hiddenColumnFields());
    if (next.has(key)) {
      next.delete(key);
    } else {
      // Prevent hiding the last remaining visible column
      if (this.visibleColumns().length <= 1) {
        return;
      }
      next.add(key);
    }
    this.hiddenColumnFields.set(next);
  }

  public toggleColumnChooser(): void {
    this.columnChooserOpen.update((v) => !v);
  }

  /**
   * Export visible table data to CSV (with proper RFC 4180 quote escaping).
   */
  public exportCSV(filename?: string): void {
    const rows = this.sortedRows();
    const cols = this.visibleColumns();
    const escapeCell = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    let csv = cols.map((c) => escapeCell(c.header())).join(',') + '\r\n';
    rows.forEach((r) => {
      const line = cols.map((c) => escapeCell(this.resolveFieldData(r, c.field()))).join(',');
      csv += line + '\r\n';
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename || `${this.exportFilename()}.csv`);
    link.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Export visible table data to JSON.
   */
  public exportJSON(filename?: string): void {
    const rows = this.sortedRows();
    const cols = this.visibleColumns();
    const payload = rows.map((r) => {
      const obj: Record<string, any> = {};
      cols.forEach((c) => {
        const key = c.field() || c.header();
        obj[key] = this.resolveFieldData(r, c.field());
      });
      return obj;
    });

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename || `${this.exportFilename()}.json`);
    link.click();
    URL.revokeObjectURL(url);
  }
}

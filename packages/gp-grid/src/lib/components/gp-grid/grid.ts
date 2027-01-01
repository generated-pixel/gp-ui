import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  input,
  output,
  model,
  signal,
  computed,
  ElementRef,
  inject,
  NgZone,
  contentChild,
  TemplateRef
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { GpGridItem } from '../../models/grid-item.model';
import {
  DEFAULT_GRID_BREAKPOINTS,
  DEFAULT_GRID_DEVICES,
  GpGridBreakpoint,
  GpGridBreakpointsConfig,
  GpGridCompactType,
  GpGridDeviceConfig,
  GpGridDeviceMode,
  GpGridResponsiveLayoutDocument,
  GpGridWidgetOptionsMode
} from '../../models/grid-config.model';
import { GpGridChangeEvent, GpGridOptionsCloseEvent } from '../../models/grid-events.model';
import { GpGridEngine } from '../../engine/grid-engine';
import { GpGridHistory } from '../../engine/grid-history';
import {
  GpBase,
  GpIcon,
  GpEmptyState,
  GpTranslationService,
  GpBadgeSeverity,
  GpLiveAnnouncerService,
  GpCommandPaletteService,
  GpThemeService
} from '@generatedpixel/gp-ui';
import { GpGridPersistenceAdapter } from '../../services/grid-persistence';
import { GpGridItemRule, evaluateGridItemRules } from '../../services/grid-rule-evaluator';
import { GpGridWidgetCatalogService } from '../../services/grid-widget-catalog.service';
import { GpGridWidget } from '../gp-grid-widget/grid-widget';
import { GpGridKpiWidget } from '../gp-grid-kpi-widget/grid-kpi-widget';
import { GpGridChartWidget } from '../gp-grid-chart-widget/grid-chart-widget';
import { GpGridTableWidget } from '../gp-grid-table-widget/grid-table-widget';
import { GpGridListWidget } from '../gp-grid-list-widget/grid-list-widget';
import { GpGridProgressWidget } from '../gp-grid-progress-widget/grid-progress-widget';

export interface DragState {
  itemId: string;
  startX: number;
  startY: number;
  startPixelX: number;
  startPixelY: number;
  currentPixelX: number;
  currentPixelY: number;
  targetCol: number;
  targetRow: number;
  originalItem: GpGridItem;
}

export interface ResizeState {
  itemId: string;
  axis: 'se' | 'e' | 's';
  startX: number;
  startY: number;
  startW: number;
  startH: number;
  targetW: number;
  targetH: number;
  originalItem: GpGridItem;
}

@Component({
  selector: 'gp-grid',
  imports: [
    NgTemplateOutlet,
    GpGridWidget,
    GpGridKpiWidget,
    GpGridChartWidget,
    GpGridTableWidget,
    GpGridListWidget,
    GpGridProgressWidget,
    GpEmptyState,
    GpIcon
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './grid.html',
  styleUrl: './grid.scss',
  host: {
    class: 'gp-grid-host',
    '[class.gp-grid--dragging]': 'isDragging()',
    '[class.gp-grid--resizing]': 'isResizing()',
    '[class.gp-grid--show-gridlines]': 'showGridLines()',
    '[style.min-height.px]': 'gridPixelHeight()'
  }
})
export class GpGrid extends GpBase {
  private elementRef = inject(ElementRef);
  private ngZone = inject(NgZone);
  private liveAnnouncer = inject(GpLiveAnnouncerService, { optional: true });
  private commandPalette = inject(GpCommandPaletteService, { optional: true });
  private themeService = inject(GpThemeService, { optional: true });
  private widgetCatalog = inject(GpGridWidgetCatalogService, { optional: true });
  private unregisterCommands?: () => void;

  // --- SIGNALS (Inputs & Model) ---
  /**
   * Two-way bound signal for grid items.
   */
  public items = model<GpGridItem[]>([]);

  /**
   * Number of columns in the grid layout (e.g. 12).
   */
  public columns = input<number>(12);

  /**
   * Height of each row in pixels.
   */
  public rowHeight = input<number>(80);

  /**
   * Spacing / gap between widgets in pixels.
   */
  public gap = input<number>(16);

  /**
   * Minimum rows rendered in the grid container.
   */
  public minRows = input<number>(2);

  /**
   * Compaction mode: 'vertical' packs items upwards; 'none' allows free placement.
   */
  public compactType = input<GpGridCompactType>('vertical');

  /**
   * Whether to animate layout transitions.
   */
  public animate = input<boolean>(true);

  /**
   * Read-only mode disables all dragging and resizing.
   */
  public readonly = input<boolean>(false);

  /**
   * Whether to display subtle grid column and row guide lines.
   */
  public showGridLines = input<boolean>(false);

  /**
   * Enable automatic responsive column reflow based on container width and `breakpoints`.
   */
  public responsive = input<boolean>(false);

  /**
   * Responsive breakpoint definitions used when `[responsive]="true"`.
   */
  public breakpoints = input<GpGridBreakpointsConfig>(DEFAULT_GRID_BREAKPOINTS);

  /**
   * Enable keyboard navigation for moving (Arrow keys), resizing (Shift+Arrow), and Undo/Redo (Ctrl+Z / Ctrl+Y).
   */
  public enableKeyboard = input<boolean>(true);

  /**
   * How clicking a widget's options button behaves ('event' | 'modal').
   */
  public optionsMode = input<GpGridWidgetOptionsMode>('event');

  /**
   * Whether to show an interactive lock/unlock toggle button in widget headers.
   */
  public showLockButton = input<boolean>(false);

  /**
   * Automatically register contextual grid commands (Undo, Redo, Compact) in GpCommandPaletteService.
   */
  public registerCommands = input<boolean>(false);

  /**
   * Optional persistence adapter for auto-loading and auto-saving layout coordinates.
   */
  public persistence = input<GpGridPersistenceAdapter | undefined>(undefined);

  /**
   * Optional declarative dashboard rules applied dynamically to displayed items.
   */
  public itemRules = input<GpGridItemRule[]>([]);

  /**
   * Scale effective rowHeight and gap using GpThemeService.densityScale() when enabled.
   */
  public respectDensity = input<boolean>(false);

  /**
   * Active device mode: 'auto' uses ResizeObserver; 'desktop' | 'tablet' | 'mobile' locks to that authoring viewport.
   */
  public deviceMode = model<GpGridDeviceMode>('auto');

  /**
   * Device breakpoint definitions (columns, preview width, optional rowHeight/gap) for multi-device layouts.
   */
  public devicePresets = input<Record<string, GpGridDeviceConfig>>(DEFAULT_GRID_DEVICES);

  /**
   * Two-way bindable v3 multi-device responsive layout document for external storage & cross-device sync.
   */
  public responsiveLayouts = model<GpGridResponsiveLayoutDocument | null>(null);

  /**
   * Localizable title text when grid is empty.
   */
  public emptyTitle = input<string>('');

  /**
   * Localizable description text when grid is empty.
   */
  public emptyMessage = input<string>('');

  /**
   * Localizable tooltip for the widget corner resize handle.
   */
  public resizeHandleTitle = input<string>('');

  /**
   * Localizable accessibility aria-label for the widget corner resize handle.
   */
  public resizeHandleAriaLabel = input<string>('');

  /**
   * Custom empty state template.
   */
  public emptyTemplate = contentChild<TemplateRef<any>>('emptyTemplate');

  /**
   * Custom widget content template.
   */
  public widgetTemplate = contentChild<TemplateRef<{ $implicit: GpGridItem }>>('widgetTemplate');

  /**
   * Custom widget options template rendered when optionsMode is 'modal'.
   */
  public widgetOptionsTemplate = contentChild<
    TemplateRef<{
      $implicit: GpGridItem;
      close: () => void;
    }>
  >('widgetOptionsTemplate');

  // --- LOCALIZATION & ACCESSIBILITY COMPUTED PROPERTIES ---
  public effectiveEmptyTitle = computed(() => {
    return this.emptyTitle() || this.translationService?.translation().grid?.emptyTitle || 'Grid Canvas is Empty';
  });

  public effectiveEmptyMessage = computed(() => {
    return (
      this.emptyMessage() ||
      this.translationService?.translation().grid?.emptyMessage ||
      'No widgets placed on this grid. Add widgets dynamically using the grid controls or API.'
    );
  });

  public effectiveResizeHandleTitle = computed(() => {
    return this.resizeHandleTitle() || this.translationService?.translation().grid?.resizeHandle || 'Drag to resize';
  });

  public effectiveResizeHandleAriaLabel = computed(() => {
    return this.resizeHandleAriaLabel() || this.effectiveResizeHandleTitle();
  });

  public effectiveAriaLabel = computed(() => {
    return this.ariaLabel() || this.translationService?.translation().grid?.ariaLabel || 'Grid layout';
  });

  // --- OUTPUT EVENTS ---
  public itemMoved = output<GpGridChangeEvent>();
  public itemResized = output<GpGridChangeEvent>();
  public itemRemoved = output<GpGridItem>();
  public itemOptionsClick = output<{ event: MouseEvent; item: GpGridItem }>();
  public itemOptionsClose = output<GpGridOptionsCloseEvent>();
  public itemNavigate = output<{ routerLink: string | any[]; queryParams?: Record<string, any>; item: GpGridItem }>();
  public itemClick = output<{ data?: any; item: GpGridItem }>();
  public layoutChanged = output<GpGridItem[]>();
  public layoutJsonChanged = output<string>();
  public breakpointChanged = output<{ breakpoint: GpGridBreakpoint; cols: number }>();
  public deviceChanged = output<{ device: string; cols: number; customized: boolean }>();

  // --- INTERNAL REACTIVE STATE ---
  public containerWidth = signal<number>(1200);
  public previewItems = signal<GpGridItem[] | null>(null);
  public activeDrag = signal<DragState | null>(null);
  public activeResize = signal<ResizeState | null>(null);
  public placeholderPos = signal<{ x: number; y: number; w: number; h: number; valid: boolean } | null>(null);
  public liveAnnouncement = signal<string>('');
  public saveStatus = signal<'idle' | 'saving' | 'saved' | 'error'>('idle');

  private readonly history = new GpGridHistory(50);
  public readonly canUndo = this.history.canUndo;
  public readonly canRedo = this.history.canRedo;
  private lastBreakpoint: GpGridBreakpoint | null = null;

  private resizeObserver?: ResizeObserver;
  private cleanupListeners: (() => void)[] = [];

  // --- COMPUTED STATE ---
  public isDragging = computed(() => this.activeDrag() !== null);
  public isResizing = computed(() => this.activeResize() !== null);

  public isMultiDeviceMode = computed<boolean>(() => this.deviceMode() !== 'auto' || this.responsiveLayouts() !== null);

  public activeDevice = computed<string>(() => {
    const mode = this.deviceMode();
    if (mode !== 'auto') {
      return mode;
    }
    return GpGridEngine.resolveDeviceKey(this.containerWidth(), this.devicePresets());
  });

  public activeDeviceConfig = computed<GpGridDeviceConfig | undefined>(() => {
    return this.devicePresets()[this.activeDevice()];
  });

  public activeDevicePreviewWidth = computed<number | null>(() => {
    if (this.deviceMode() === 'auto') {
      return null;
    }
    return this.activeDeviceConfig()?.previewWidth ?? null;
  });

  public isActiveDeviceCustomized = computed<boolean>(() => {
    return this.responsiveLayouts()?.customized.includes(this.activeDevice()) ?? false;
  });

  public activeBreakpointInfo = computed(() => {
    if (this.isMultiDeviceMode()) {
      const cfg = this.activeDeviceConfig();
      return {
        breakpoint: 'lg' as GpGridBreakpoint,
        cols: Math.max(1, cfg?.cols ?? this.columns())
      };
    }
    if (!this.responsive()) {
      return { breakpoint: 'lg' as GpGridBreakpoint, cols: Math.max(1, this.columns()) };
    }
    return GpGridEngine.resolveBreakpoint(this.containerWidth(), this.breakpoints());
  });

  public activeBreakpoint = computed<GpGridBreakpoint>(() => this.activeBreakpointInfo().breakpoint);

  public effectiveColumns = computed<number>(() => this.activeBreakpointInfo().cols);

  public effectiveRowHeight = computed(() => {
    const base = this.isMultiDeviceMode() ? (this.activeDeviceConfig()?.rowHeight ?? this.rowHeight()) : this.rowHeight();
    if (!this.respectDensity() || !this.themeService) {
      return base;
    }
    return Math.round(base * this.themeService.densityScale());
  });

  public effectiveGap = computed(() => {
    const base = this.isMultiDeviceMode() ? (this.activeDeviceConfig()?.gap ?? this.gap()) : this.gap();
    if (!this.respectDensity() || !this.themeService) {
      return base;
    }
    return Math.round(base * this.themeService.densityScale());
  });

  public displayItems = computed(() => {
    let list: GpGridItem[];
    if (this.previewItems()) {
      list = this.previewItems()!;
    } else if (this.isMultiDeviceMode()) {
      list = GpGridEngine.resolveDeviceItems(
        this.responsiveLayouts(),
        this.items(),
        this.activeDevice(),
        this.devicePresets(),
        this.compactType()
      ).filter((it) => !it['hidden']);
    } else if (this.responsive()) {
      list = GpGridEngine.reflowForColumns(this.items(), this.effectiveColumns(), this.compactType());
    } else {
      list = this.items();
    }
    const rules = this.itemRules();
    return rules.length > 0 ? evaluateGridItemRules(list, rules) : list;
  });

  public columnWidth = computed(() => {
    const cols = Math.max(1, this.effectiveColumns());
    const g = this.effectiveGap();
    const previewW = this.activeDevicePreviewWidth();
    const width = previewW !== null ? Math.min(this.containerWidth(), previewW) : this.containerWidth();
    const available = Math.max(0, width - (cols - 1) * g);
    return available / cols;
  });

  public totalRows = computed(() => {
    const itemsList = this.displayItems();
    const baseRows = GpGridEngine.calculateRowCount(itemsList, this.minRows());
    const ph = this.placeholderPos();
    if (ph) {
      return Math.max(baseRows, ph.y + ph.h);
    }
    return baseRows;
  });

  public gridPixelHeight = computed(() => {
    const rows = this.totalRows();
    const rHeight = this.effectiveRowHeight();
    const g = this.effectiveGap();
    return rows * rHeight + Math.max(0, rows - 1) * g;
  });

  public gridGuideCols = computed(() => {
    return Array.from({ length: this.effectiveColumns() }, (_, i) => i);
  });

  public gridGuideRows = computed(() => {
    return Array.from({ length: Math.max(this.totalRows(), this.minRows()) }, (_, i) => i);
  });

  public gridGuideCells = computed(() => {
    const cols = Math.max(1, this.effectiveColumns());
    const rows = Math.max(this.totalRows(), this.minRows());
    return Array.from({ length: cols * rows }, (_, i) => i);
  });

  public gridLinesStyle = computed<Record<string, string>>(() => {
    const cols = Math.max(1, this.effectiveColumns());
    const rows = Math.max(this.totalRows(), this.minRows());
    const rowH = this.effectiveRowHeight();
    const g = this.effectiveGap();
    return {
      gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
      gridTemplateRows: `repeat(${rows}, ${rowH}px)`,
      gap: `${g}px`,
      height: `${this.gridPixelHeight()}px`
    };
  });

  public override onInit(): void {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = entry.contentRect.width;
          if (w > 0) {
            this.containerWidth.set(w);
            if (this.responsive()) {
              const info = GpGridEngine.resolveBreakpoint(w, this.breakpoints());
              if (this.lastBreakpoint !== info.breakpoint) {
                this.lastBreakpoint = info.breakpoint;
                this.breakpointChanged.emit(info);
              }
            }
          }
        }
      });
      this.resizeObserver.observe(this.elementRef.nativeElement);
    }

    const adapter = this.persistence();
    if (adapter) {
      const loaded = adapter.load();
      if (loaded && typeof (loaded as Promise<string | null>).then === 'function') {
        (loaded as Promise<string | null>).then((json) => {
          if (json) {
            this.applyLoadedJson(json);
          }
        });
      } else if (typeof loaded === 'string' && loaded) {
        this.applyLoadedJson(loaded);
      }
    }

    if (this.registerCommands() && this.commandPalette) {
      const prefix = `gp-grid-${this.id() || 'default'}`;
      const cmds = [
        {
          id: `${prefix}-undo`,
          title: 'Grid: Undo Layout Change',
          icon: 'undo',
          category: 'Grid',
          shortcut: 'Ctrl+Z',
          action: () => this.undo()
        },
        {
          id: `${prefix}-redo`,
          title: 'Grid: Redo Layout Change',
          icon: 'redo',
          category: 'Grid',
          shortcut: 'Ctrl+Y',
          action: () => this.redo()
        },
        {
          id: `${prefix}-compact`,
          title: 'Grid: Compact Layout Vertically',
          icon: 'compress',
          category: 'Grid',
          action: () => this.compact()
        }
      ];
      this.unregisterCommands = this.commandPalette.registerCommands(cmds);
    }
  }

  public asBadgeSeverity(sev?: string): GpBadgeSeverity {
    if (
      sev === 'primary' ||
      sev === 'secondary' ||
      sev === 'success' ||
      sev === 'warning' ||
      sev === 'danger' ||
      sev === 'info' ||
      sev === 'contrast'
    ) {
      return sev;
    }
    return 'primary';
  }

  public override onDestroy(): void {
    this.resizeObserver?.disconnect();
    this.removeGlobalListeners();
    this.setBodyCursor(null);
    this.unregisterCommands?.();
    this.unregisterCommands = undefined;
  }

  /**
   * Computes CSS style object for positioning and sizing a grid widget item.
   */
  public getItemStyle(item: GpGridItem): Record<string, string> {
    const colW = this.columnWidth();
    const rowH = this.effectiveRowHeight();
    const g = this.effectiveGap();

    const isDraggingThis = this.activeDrag()?.itemId === item.id;
    const isResizingThis = this.activeResize()?.itemId === item.id;

    let leftPx: number;
    let topPx: number;
    let widthPx: number;
    let heightPx: number;

    if (isDraggingThis && this.activeDrag()) {
      const drag = this.activeDrag()!;
      leftPx = drag.currentPixelX;
      topPx = drag.currentPixelY;
      widthPx = item.w * colW + (item.w - 1) * g;
      heightPx = item.h * rowH + (item.h - 1) * g;
    } else if (isResizingThis && this.activeResize()) {
      const res = this.activeResize()!;
      leftPx = item.x * (colW + g);
      topPx = item.y * (rowH + g);
      widthPx = res.targetW * colW + (res.targetW - 1) * g;
      heightPx = res.targetH * rowH + (res.targetH - 1) * g;
    } else {
      leftPx = item.x * (colW + g);
      topPx = item.y * (rowH + g);
      widthPx = item.w * colW + (item.w - 1) * g;
      heightPx = item.h * rowH + (item.h - 1) * g;
    }

    return {
      transform: `translate3d(${Math.round(leftPx)}px, ${Math.round(topPx)}px, 0)`,
      width: `${Math.max(20, Math.round(widthPx))}px`,
      height: `${Math.max(20, Math.round(heightPx))}px`,
      transition:
        isDraggingThis || !this.animate()
          ? 'none'
          : 'transform 0.22s cubic-bezier(0.2, 0, 0, 1), width 0.22s cubic-bezier(0.2, 0, 0, 1), height 0.22s cubic-bezier(0.2, 0, 0, 1)',
      zIndex: isDraggingThis ? '100' : isResizingThis ? '90' : '1'
    };
  }

  /**
   * Computes CSS style for the drop destination ghost placeholder.
   */
  public getPlaceholderStyle(): Record<string, string> {
    const ph = this.placeholderPos();
    if (!ph) {
      return { display: 'none' };
    }

    const colW = this.columnWidth();
    const rowH = this.effectiveRowHeight();
    const g = this.effectiveGap();

    const leftPx = ph.x * (colW + g);
    const topPx = ph.y * (rowH + g);
    const widthPx = ph.w * colW + (ph.w - 1) * g;
    const heightPx = ph.h * rowH + (ph.h - 1) * g;

    return {
      transform: `translate3d(${Math.round(leftPx)}px, ${Math.round(topPx)}px, 0)`,
      width: `${Math.round(widthPx)}px`,
      height: `${Math.round(heightPx)}px`,
      transition: this.animate()
        ? 'transform 0.15s cubic-bezier(0.2, 0, 0, 1), width 0.15s ease, height 0.15s ease'
        : 'none'
    };
  }

  // --- DRAG INTERACTION ---
  private static readonly DRAG_THRESHOLD_PX = 5;

  public onWidgetPointerDown(event: PointerEvent, item: GpGridItem): void {
    if (this.readonly() || item.fixed || item.locked || item.draggable === false) {
      return;
    }

    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    const target = event.target as HTMLElement;

    // Ignore clicks on interactive controls
    if (
      target.closest('.gp-grid-widget-resize-handle') ||
      target.closest('.gp-grid-corner-resize-hitbox') ||
      target.closest('.gp-grid-widget-action-btn') ||
      target.closest('button') ||
      target.closest('a') ||
      target.closest('input') ||
      target.closest('select') ||
      target.closest('textarea')
    ) {
      return;
    }

    const isHeaderOrHandle =
      target.closest('.gp-grid-widget-drag-handle') ||
      target.closest('.gp-grid-drag-handle') ||
      target.closest('.gp-grid-widget-header') ||
      target.closest('.gp-grid-kpi-top') ||
      target.closest('.gp-grid-chart-header') ||
      target.closest('.gp-grid-table-header') ||
      target.closest('.gp-grid-list-header') ||
      target.closest('.gp-grid-progress-header');

    if (!isHeaderOrHandle) {
      return;
    }

    const colW = this.columnWidth();
    const rowH = this.effectiveRowHeight();
    const g = this.effectiveGap();

    const startPixelX = item.x * (colW + g);
    const startPixelY = item.y * (rowH + g);

    const pendingDrag: DragState = {
      itemId: item.id,
      startX: event.clientX,
      startY: event.clientY,
      startPixelX,
      startPixelY,
      currentPixelX: startPixelX,
      currentPixelY: startPixelY,
      targetCol: item.x,
      targetRow: item.y,
      originalItem: { ...item }
    };

    let dragStarted = false;

    this.ngZone.runOutsideAngular(() => {
      const onPointerMove = (e: PointerEvent) => {
        if (!dragStarted) {
          const dist = Math.hypot(e.clientX - pendingDrag.startX, e.clientY - pendingDrag.startY);
          if (dist < GpGrid.DRAG_THRESHOLD_PX) {
            return;
          }
          dragStarted = true;
          this.setBodyCursor('grabbing');
          this.ngZone.run(() => {
            this.activeDrag.set(pendingDrag);
            this.placeholderPos.set({ x: item.x, y: item.y, w: item.w, h: item.h, valid: true });
          });
        }
        this.handleDragMove(e);
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!dragStarted) {
          this.removeGlobalListeners();
          return;
        }
        this.handleDragEnd(e);
      };

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.cancelActiveInteraction('Drag cancelled.');
        }
      };

      window.addEventListener('pointermove', onPointerMove, { passive: false });
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
      window.addEventListener('keydown', onKeyDown);

      this.cleanupListeners.push(() => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        window.removeEventListener('keydown', onKeyDown);
      });
    });
  }

  private handleDragMove(e: PointerEvent): void {
    const drag = this.activeDrag();
    if (!drag) {
      return;
    }

    e.preventDefault();

    // Smooth viewport auto-scroll when dragging near top/bottom edges
    if (typeof window !== 'undefined') {
      const edgeThreshold = 48;
      if (e.clientY < edgeThreshold) {
        window.scrollBy(0, -12);
      } else if (e.clientY > window.innerHeight - edgeThreshold) {
        window.scrollBy(0, 12);
      }
    }

    const deltaX = e.clientX - drag.startX;
    const deltaY = e.clientY - drag.startY;

    const currentPixelX = drag.startPixelX + deltaX;
    const currentPixelY = drag.startPixelY + deltaY;

    const colW = this.columnWidth();
    const rowH = this.effectiveRowHeight();
    const g = this.effectiveGap();
    const cols = this.effectiveColumns();

    // Calculate tentative grid column & row
    let tentativeCol = Math.round(currentPixelX / (colW + g));
    let tentativeRow = Math.round(currentPixelY / (rowH + g));

    tentativeCol = Math.max(0, Math.min(cols - drag.originalItem.w, tentativeCol));
    tentativeRow = Math.max(0, tentativeRow);

    const candidate: GpGridItem = {
      ...drag.originalItem,
      x: tentativeCol,
      y: tentativeRow
    };

    const currentLayout = this.getActiveDeviceWorkingItems();

    // Check collision with locked items
    const isOverlappingLocked = GpGridEngine.overlapsLockedItem(candidate, currentLayout);

    this.ngZone.run(() => {
      this.activeDrag.set({
        ...drag,
        currentPixelX,
        currentPixelY,
        targetCol: tentativeCol,
        targetRow: tentativeRow
      });

      if (isOverlappingLocked) {
        // Locked items cannot be displaced or dropped on!
        this.placeholderPos.set({
          x: tentativeCol,
          y: tentativeRow,
          w: drag.originalItem.w,
          h: drag.originalItem.h,
          valid: false
        });
      } else {
        this.placeholderPos.set({
          x: tentativeCol,
          y: tentativeRow,
          w: drag.originalItem.w,
          h: drag.originalItem.h,
          valid: true
        });

        // Realign non-locked items in live preview
        const realigned = GpGridEngine.realignGrid(currentLayout, candidate, cols, this.compactType());
        this.previewItems.set(realigned);
      }
    });
  }

  private handleDragEnd(e: PointerEvent): void {
    const drag = this.activeDrag();
    this.removeGlobalListeners();
    this.setBodyCursor(null);

    if (!drag) {
      return;
    }

    this.ngZone.run(() => {
      const ph = this.placeholderPos();
      const currentLayout = this.getActiveDeviceWorkingItems();
      let updatedItems: GpGridItem[];

      if (ph && ph.valid) {
        const finalItem: GpGridItem = {
          ...drag.originalItem,
          x: ph.x,
          y: ph.y
        };

        updatedItems = GpGridEngine.realignGrid(currentLayout, finalItem, this.effectiveColumns(), this.compactType());

        const changeEvent: GpGridChangeEvent = {
          item: finalItem,
          oldX: drag.originalItem.x,
          oldY: drag.originalItem.y,
          oldW: drag.originalItem.w,
          oldH: drag.originalItem.h,
          newX: finalItem.x,
          newY: finalItem.y,
          newW: finalItem.w,
          newH: finalItem.h,
          allItems: updatedItems
        };

        this.history.push(currentLayout);
        if (this.isMultiDeviceMode()) {
          this.commitDeviceLayout(updatedItems);
        } else {
          this.items.set(updatedItems);
        }
        this.persistCurrentLayout();
        this.itemMoved.emit(changeEvent);
        this.layoutChanged.emit(updatedItems);
      } else {
        // Drop was invalid / over a locked item - revert to previous state
        updatedItems = this.items();
      }

      this.previewItems.set(null);
      this.activeDrag.set(null);
      this.placeholderPos.set(null);
    });
  }

  // --- RESIZE INTERACTION ---
  public onResizePointerDown(event: PointerEvent, item: GpGridItem, axis: 'se' | 'e' | 's' = 'se'): void {
    if (this.readonly() || item.fixed || item.locked || item.resizable === false) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const resizeState: ResizeState = {
      itemId: item.id,
      axis,
      startX: event.clientX,
      startY: event.clientY,
      startW: item.w,
      startH: item.h,
      targetW: item.w,
      targetH: item.h,
      originalItem: { ...item }
    };

    this.activeResize.set(resizeState);
    this.placeholderPos.set({ x: item.x, y: item.y, w: item.w, h: item.h, valid: true });
    this.setBodyCursor(axis === 'e' ? 'e-resize' : axis === 's' ? 's-resize' : 'se-resize');

    this.ngZone.runOutsideAngular(() => {
      const onPointerMove = (e: PointerEvent) => this.handleResizeMove(e);
      const onPointerUp = (e: PointerEvent) => this.handleResizeEnd(e);
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.cancelActiveInteraction('Resize cancelled.');
        }
      };

      window.addEventListener('pointermove', onPointerMove, { passive: false });
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
      window.addEventListener('keydown', onKeyDown);

      this.cleanupListeners.push(() => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        window.removeEventListener('keydown', onKeyDown);
      });
    });
  }

  private handleResizeMove(e: PointerEvent): void {
    const res = this.activeResize();
    if (!res) {
      return;
    }

    e.preventDefault();

    const deltaX = e.clientX - res.startX;
    const deltaY = e.clientY - res.startY;

    const colW = this.columnWidth();
    const rowH = this.effectiveRowHeight();
    const g = this.effectiveGap();
    const cols = this.effectiveColumns();

    const deltaCols = res.axis === 's' ? 0 : Math.round(deltaX / (colW + g));
    const deltaRows = res.axis === 'e' ? 0 : Math.round(deltaY / (rowH + g));

    const minW = Math.max(1, res.originalItem.minW ?? 1);
    const maxW = Math.min(cols - res.originalItem.x, res.originalItem.maxW ?? cols);
    const minH = Math.max(1, res.originalItem.minH ?? 1);
    const maxH = res.originalItem.maxH ?? 1000;

    const targetW = Math.max(minW, Math.min(maxW, res.startW + deltaCols));
    const targetH = Math.max(minH, Math.min(maxH, res.startH + deltaRows));

    const candidate: GpGridItem = {
      ...res.originalItem,
      w: targetW,
      h: targetH
    };

    const currentLayout = this.getActiveDeviceWorkingItems();
    const isOverlappingLocked = GpGridEngine.overlapsLockedItem(candidate, currentLayout);

    this.ngZone.run(() => {
      this.activeResize.set({
        ...res,
        targetW,
        targetH
      });

      if (isOverlappingLocked) {
        this.placeholderPos.set({
          x: res.originalItem.x,
          y: res.originalItem.y,
          w: targetW,
          h: targetH,
          valid: false
        });
      } else {
        this.placeholderPos.set({
          x: res.originalItem.x,
          y: res.originalItem.y,
          w: targetW,
          h: targetH,
          valid: true
        });

        const realigned = GpGridEngine.resolveResize(currentLayout, candidate, cols);
        this.previewItems.set(realigned);
      }
    });
  }

  private handleResizeEnd(e: PointerEvent): void {
    const res = this.activeResize();
    this.removeGlobalListeners();
    this.setBodyCursor(null);

    if (!res) {
      return;
    }

    this.ngZone.run(() => {
      const ph = this.placeholderPos();
      const currentLayout = this.getActiveDeviceWorkingItems();
      let updatedItems: GpGridItem[];

      if (ph && ph.valid) {
        const finalItem: GpGridItem = {
          ...res.originalItem,
          w: ph.w,
          h: ph.h
        };

        updatedItems = GpGridEngine.resolveResize(currentLayout, finalItem, this.effectiveColumns());

        const changeEvent: GpGridChangeEvent = {
          item: finalItem,
          oldX: res.originalItem.x,
          oldY: res.originalItem.y,
          oldW: res.originalItem.w,
          oldH: res.originalItem.h,
          newX: finalItem.x,
          newY: finalItem.y,
          newW: finalItem.w,
          newH: finalItem.h,
          allItems: updatedItems
        };

        this.history.push(currentLayout);
        if (this.isMultiDeviceMode()) {
          this.commitDeviceLayout(updatedItems);
        } else {
          this.items.set(updatedItems);
        }
        this.persistCurrentLayout();
        this.itemResized.emit(changeEvent);
        this.layoutChanged.emit(updatedItems);
      } else {
        updatedItems = this.items();
      }

      this.previewItems.set(null);
      this.activeResize.set(null);
      this.placeholderPos.set(null);
    });
  }

  private announce(message: string): void {
    this.liveAnnouncement.set(message);
    this.liveAnnouncer?.announce(message, 'polite');
  }

  private cancelActiveInteraction(announcement: string): void {
    this.removeGlobalListeners();
    this.setBodyCursor(null);
    this.ngZone.run(() => {
      this.previewItems.set(null);
      this.activeDrag.set(null);
      this.activeResize.set(null);
      this.placeholderPos.set(null);
      this.announce(announcement);
    });
  }

  /**
   * Switch the active authoring device viewport ('auto' | 'desktop' | 'tablet' | 'mobile').
   */
  public setDeviceMode(mode: GpGridDeviceMode): void {
    if (mode !== 'auto' && !this.responsiveLayouts()) {
      const seeded = GpGridEngine.createResponsiveDocument(this.items(), this.devicePresets(), 'desktop');
      this.responsiveLayouts.set(seeded);
    }
    this.deviceMode.set(mode);
    this.deviceChanged.emit({
      device: this.activeDevice(),
      cols: this.effectiveColumns(),
      customized: this.isActiveDeviceCustomized()
    });
  }

  /**
   * Discard custom overrides for a device so it re-derives cleanly from the nearest larger device.
   */
  public resetDeviceLayout(device: string = this.activeDevice()): void {
    const doc = this.responsiveLayouts();
    if (!doc) {
      return;
    }
    const nextDoc = GpGridEngine.resetDeviceLayout(doc, device);
    this.responsiveLayouts.set(nextDoc);
    this.layoutJsonChanged.emit(GpGridEngine.serializeResponsiveLayout(nextDoc));
    this.persistCurrentLayout();
  }

  /**
   * Copy and reflow one device's layout onto another device.
   */
  public copyDeviceLayout(fromDevice: string, toDevice: string): void {
    const baseDoc =
      this.responsiveLayouts() ?? GpGridEngine.createResponsiveDocument(this.items(), this.devicePresets(), 'desktop');
    const nextDoc = GpGridEngine.copyDeviceLayout(
      baseDoc,
      fromDevice,
      toDevice,
      this.items(),
      this.devicePresets(),
      this.compactType()
    );
    this.responsiveLayouts.set(nextDoc);
    this.layoutJsonChanged.emit(GpGridEngine.serializeResponsiveLayout(nextDoc));
    this.persistCurrentLayout();
  }

  /**
   * Toggle whether a widget is hidden specifically on the active (or specified) device.
   */
  public toggleWidgetVisibilityOnDevice(itemId: string, device: string = this.activeDevice()): void {
    const baseDoc =
      this.responsiveLayouts() ?? GpGridEngine.createResponsiveDocument(this.items(), this.devicePresets(), 'desktop');
    const nextDoc = GpGridEngine.toggleItemVisibilityOnDevice(
      baseDoc,
      itemId,
      device,
      this.items(),
      this.devicePresets(),
      this.compactType()
    );
    this.responsiveLayouts.set(nextDoc);
    this.layoutJsonChanged.emit(GpGridEngine.serializeResponsiveLayout(nextDoc));
    this.persistCurrentLayout();
  }

  /**
   * Returns true if the given widget is hidden on the active (or specified) device.
   */
  public isWidgetHiddenOnDevice(itemId: string, device: string = this.activeDevice()): boolean {
    const doc = this.responsiveLayouts();
    if (!doc) {
      return false;
    }
    const placements = doc.layouts[device];
    return !!placements?.find((p) => p.id === itemId)?.hidden;
  }

  /**
   * Build and return the current v3 multi-device responsive layout document.
   */
  public exportResponsiveDocument(): GpGridResponsiveLayoutDocument {
    return (
      this.responsiveLayouts() ??
      GpGridEngine.createResponsiveDocument(this.items(), this.devicePresets(), this.activeDevice())
    );
  }

  /**
   * Export the multi-device responsive layout document as a JSON string for external storage.
   */
  public exportResponsiveLayout(pretty = false): string {
    return GpGridEngine.serializeResponsiveLayout(this.exportResponsiveDocument(), pretty);
  }

  /**
   * Import a v3 multi-device layout JSON string or object (auto-upgrades v2 single layouts).
   */
  public importResponsiveLayout(input: string | GpGridResponsiveLayoutDocument): boolean {
    const parsed = GpGridEngine.parseResponsiveLayout(input, this.devicePresets());
    if (!parsed) {
      return false;
    }
    this.responsiveLayouts.set(parsed);
    const activeItems = GpGridEngine.resolveDeviceItems(
      parsed,
      this.items(),
      this.activeDevice(),
      this.devicePresets(),
      this.compactType()
    );
    this.items.set(activeItems);
    this.layoutJsonChanged.emit(GpGridEngine.serializeResponsiveLayout(parsed));
    this.layoutChanged.emit(activeItems);
    return true;
  }

  private getActiveDeviceWorkingItems(): GpGridItem[] {
    if (!this.isMultiDeviceMode()) {
      return this.items();
    }
    return GpGridEngine.resolveDeviceItems(
      this.responsiveLayouts(),
      this.items(),
      this.activeDevice(),
      this.devicePresets(),
      this.compactType()
    ).filter((it) => !it['hidden']);
  }

  private commitDeviceLayout(updatedVisibleItems: GpGridItem[]): void {
    const device = this.activeDevice();
    const baseDoc =
      this.responsiveLayouts() ?? GpGridEngine.createResponsiveDocument(this.items(), this.devicePresets(), 'desktop');

    // Preserve any hidden items for this device while updating visible items
    const existingPlacements = baseDoc.layouts[device] ?? [];
    const hiddenItems = this.items()
      .filter((it) => existingPlacements.some((p) => p.id === it.id && p.hidden))
      .map((it) => ({ ...it, hidden: true }));

    const mergedForDevice = [...updatedVisibleItems, ...hiddenItems];
    const nextDoc = GpGridEngine.updateDeviceLayout(baseDoc, device, mergedForDevice, this.devicePresets());
    this.responsiveLayouts.set(nextDoc);

    // Keep canonical `items` coordinates synced when editing the primary/desktop device
    if (device === 'desktop') {
      this.items.set(mergedForDevice);
    }

    this.layoutJsonChanged.emit(GpGridEngine.serializeResponsiveLayout(nextDoc));
  }

  private commitLayout(updatedItems: GpGridItem[]): void {
    if (this.isMultiDeviceMode()) {
      this.commitDeviceLayout(updatedItems);
    } else {
      this.items.set(updatedItems);
    }
    this.persistCurrentLayout();
  }

  private applyLoadedJson(json: string): void {
    try {
      const raw = JSON.parse(json);
      if (raw && typeof raw === 'object' && raw.version === 3) {
        const parsed = GpGridEngine.parseResponsiveLayout(raw, this.devicePresets());
        if (parsed) {
          this.responsiveLayouts.set(parsed);
          if (this.items().length > 0) {
            const resolved = GpGridEngine.resolveDeviceItems(
              parsed,
              this.items(),
              this.activeDevice(),
              this.devicePresets(),
              this.compactType()
            );
            this.items.set(resolved);
          }
          return;
        }
      }
    } catch {
      // Fall through to v2/v1 single-device restore
    }
    if (this.items().length > 0) {
      const restored = GpGridEngine.applySerializedLayout(this.items(), json);
      this.items.set(restored);
    }
  }

  private persistCurrentLayout(): void {
    const adapter = this.persistence();
    const payload = this.isMultiDeviceMode() ? this.exportResponsiveLayout() : this.exportLayout();
    if (!adapter) {
      return;
    }
    this.saveStatus.set('saving');
    try {
      const res = adapter.save(payload);
      if (res && typeof (res as Promise<void>).then === 'function') {
        (res as Promise<void>)
          .then(() => this.saveStatus.set('saved'))
          .catch(() => this.saveStatus.set('error'));
      } else {
        this.saveStatus.set('saved');
      }
    } catch {
      this.saveStatus.set('error');
    }
  }

  private setBodyCursor(cursor: string | null): void {
    if (typeof document !== 'undefined' && document.body) {
      document.body.style.cursor = cursor ?? '';
    }
  }

  // --- ITEM ACTIONS ---
  public onWidgetClose(item: GpGridItem): void {
    if (this.readonly()) {
      return;
    }

    const remaining = this.items().filter((i) => i.id !== item.id);
    this.history.push(this.items());
    this.items.set(remaining);
    const doc = this.responsiveLayouts();
    if (doc) {
      const nextDoc = GpGridEngine.syncRemovedItemInDocument(doc, item.id);
      this.responsiveLayouts.set(nextDoc);
      this.layoutJsonChanged.emit(GpGridEngine.serializeResponsiveLayout(nextDoc));
    }
    this.persistCurrentLayout();
    this.itemRemoved.emit(item);
    this.layoutChanged.emit(remaining);
  }

  public onWidgetOptions(event: { event: MouseEvent; item?: GpGridItem }, fallbackItem: GpGridItem): void {
    const it = event.item || fallbackItem;
    this.itemOptionsClick.emit({ event: event.event, item: it });
  }

  public onWidgetOptionsClose(event: GpGridOptionsCloseEvent, fallbackItem: GpGridItem): void {
    this.itemOptionsClose.emit({
      ...event,
      item: event.item || fallbackItem
    });
  }

  public onWidgetLockToggle(event: { item?: GpGridItem; locked: boolean }, fallbackItem: GpGridItem): void {
    const targetItem = event.item || fallbackItem;
    const current = this.getActiveDeviceWorkingItems();
    const updated = current.map((it) => (it.id === targetItem.id ? { ...it, locked: event.locked } : it));
    this.history.push(current);
    this.commitLayout(updated);
    this.layoutChanged.emit(updated);
  }

  /**
   * Helper method to programmatically add a new widget at the next available position.
   */
  public addWidget(widgetPartial: Partial<GpGridItem> & { id: string }, w = 4, h = 2): GpGridItem {
    const cols = this.effectiveColumns();
    const clampedW = Math.max(1, Math.min(cols, widgetPartial.w || w));
    const working = this.getActiveDeviceWorkingItems();
    const pos = GpGridEngine.findAvailablePosition(working, clampedW, widgetPartial.h || h, cols);

    const newItem: GpGridItem = {
      x: pos.x,
      y: pos.y,
      h: widgetPartial.h || h,
      draggable: true,
      resizable: true,
      closeable: true,
      fixed: false,
      locked: false,
      ...widgetPartial,
      w: clampedW
    };

    const nextList = [...this.items(), newItem];
    this.history.push(this.items());
    this.items.set(nextList);
    const doc = this.responsiveLayouts();
    if (doc) {
      const nextDoc = GpGridEngine.syncAddedItemInDocument(doc, newItem, this.activeDevice(), this.devicePresets());
      this.responsiveLayouts.set(nextDoc);
      this.layoutJsonChanged.emit(GpGridEngine.serializeResponsiveLayout(nextDoc));
    }
    this.persistCurrentLayout();
    this.layoutChanged.emit(nextList);
    return newItem;
  }

  /**
   * Instantiates and adds a widget registered in `GpGridWidgetCatalogService` by type.
   */
  public addWidgetFromCatalog(type: string, overrides?: Partial<GpGridItem>): GpGridItem | null {
    const entry = this.widgetCatalog?.get(type);
    if (!entry) {
      return null;
    }
    const id = overrides?.id || `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const defaults = entry.createItem(id);
    return this.addWidget(
      {
        title: entry.label,
        minW: entry.minW,
        minH: entry.minH,
        ...defaults,
        ...overrides,
        id
      },
      entry.defaultW,
      entry.defaultH
    );
  }

  /**
   * Undo the most recent layout mutation.
   */
  public undo(): boolean {
    const current = this.getActiveDeviceWorkingItems();
    const previous = this.history.undo(current);
    if (!previous) {
      return false;
    }
    this.commitLayout(previous);
    this.layoutChanged.emit(previous);
    this.announce('Layout change undone.');
    return true;
  }

  /**
   * Redo the most recently undone layout mutation.
   */
  public redo(): boolean {
    const current = this.getActiveDeviceWorkingItems();
    const next = this.history.redo(current);
    if (!next) {
      return false;
    }
    this.commitLayout(next);
    this.layoutChanged.emit(next);
    this.announce('Layout change redone.');
    return true;
  }

  /**
   * Serialize the current grid layout to JSON for persistence.
   */
  public exportLayout(): string {
    return GpGridEngine.serializeLayout(this.items());
  }

  /**
   * Apply a previously serialized layout JSON string onto current items.
   */
  public importLayout(json: string): void {
    const restored = GpGridEngine.applySerializedLayout(this.items(), json);
    this.history.push(this.items());
    this.items.set(restored);
    this.layoutChanged.emit(restored);
  }

  /**
   * Keyboard accessibility handler for moving (Arrow keys), resizing (Shift+Arrow), and Undo/Redo (Ctrl+Z / Ctrl+Y).
   */
  public onItemKeydown(event: KeyboardEvent, item: GpGridItem): void {
    if (!this.enableKeyboard() || this.readonly()) {
      return;
    }

    // Restrict layout keyboard shortcuts to events originating directly on the focusable grid item wrapper
    if (event.target !== event.currentTarget) {
      return;
    }

    // Undo / Redo shortcuts
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) {
        this.redo();
      } else {
        this.undo();
      }
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
      event.preventDefault();
      this.redo();
      return;
    }

    if (item.fixed || item.locked) {
      return;
    }

    const isArrow =
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown';

    if (!isArrow) {
      return;
    }

    event.preventDefault();
    const cols = this.effectiveColumns();
    const dx = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
    const dy = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;

    if (event.shiftKey) {
      if (item.resizable === false) {
        return;
      }
      const minW = Math.max(1, item.minW ?? 1);
      const maxW = Math.min(cols - item.x, item.maxW ?? cols);
      const minH = Math.max(1, item.minH ?? 1);
      const maxH = item.maxH ?? 1000;
      const targetW = Math.max(minW, Math.min(maxW, item.w + dx));
      const targetH = Math.max(minH, Math.min(maxH, item.h + dy));
      if (targetW === item.w && targetH === item.h) {
        return;
      }
      const resized: GpGridItem = { ...item, w: targetW, h: targetH };
      const currentLayout = this.getActiveDeviceWorkingItems();
      if (GpGridEngine.overlapsLockedItem(resized, currentLayout)) {
        return;
      }
      const updated = GpGridEngine.resolveResize(currentLayout, resized, cols);
      this.history.push(currentLayout);
      this.commitLayout(updated);
      this.itemResized.emit({
        item: resized,
        oldX: item.x,
        oldY: item.y,
        oldW: item.w,
        oldH: item.h,
        newX: resized.x,
        newY: resized.y,
        newW: resized.w,
        newH: resized.h,
        allItems: updated
      });
      this.layoutChanged.emit(updated);
      this.announce(`Resized ${item.title || item.id} to ${resized.w} by ${resized.h}.`);
    } else {
      if (item.draggable === false) {
        return;
      }
      const targetX = Math.max(0, Math.min(cols - item.w, item.x + dx));
      const targetY = Math.max(0, item.y + dy);
      if (targetX === item.x && targetY === item.y) {
        return;
      }
      const moved: GpGridItem = { ...item, x: targetX, y: targetY };
      const currentLayout = this.getActiveDeviceWorkingItems();
      if (GpGridEngine.overlapsLockedItem(moved, currentLayout)) {
        return;
      }
      const updated = GpGridEngine.realignGrid(currentLayout, moved, cols, this.compactType());
      this.history.push(currentLayout);
      this.commitLayout(updated);
      this.itemMoved.emit({
        item: moved,
        oldX: item.x,
        oldY: item.y,
        oldW: item.w,
        oldH: item.h,
        newX: moved.x,
        newY: moved.y,
        newW: moved.w,
        newH: moved.h,
        allItems: updated
      });
      this.layoutChanged.emit(updated);
      this.announce(`Moved ${item.title || item.id} to column ${moved.x + 1}, row ${moved.y + 1}.`);
    }
  }

  /**
   * Helper method to remove a widget by ID.
   */
  public removeWidget(id: string): void {
    const item = this.items().find((i) => i.id === id);
    if (item) {
      this.onWidgetClose(item);
    }
  }

  /**
   * Compact the grid layout immediately.
   */
  public compact(): void {
    const current = this.getActiveDeviceWorkingItems();
    const compacted = GpGridEngine.compactGrid(
      current.map((i) => ({ ...i })),
      undefined,
      this.effectiveColumns()
    );
    this.history.push(current);
    this.commitLayout(compacted);
    this.layoutChanged.emit(compacted);
  }

  private removeGlobalListeners(): void {
    while (this.cleanupListeners.length > 0) {
      const cleanup = this.cleanupListeners.pop();
      if (cleanup) {
        cleanup();
      }
    }
  }
}

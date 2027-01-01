/**
 * Vertical compaction packs widgets upwards to eliminate empty rows.
 * 'none' preserves free-form placement.
 */
export type GpGridCompactType = 'vertical' | 'none';

/**
 * How clicking a widget's options button behaves:
 * - 'event': emits optionsClick / itemOptionsClick only (default)
 * - 'modal': opens a gp-dialog modal with the widget's options
 */
export type GpGridWidgetOptionsMode = 'event' | 'modal';

/**
 * Responsive breakpoint identifiers for GpGrid.
 */
export type GpGridBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface GpGridBreakpointRule {
  /** Minimum container width in pixels for this breakpoint to activate. */
  minWidth: number;
  /** Number of columns at this breakpoint. */
  cols: number;
}

export type GpGridBreakpointsConfig = Partial<Record<GpGridBreakpoint, GpGridBreakpointRule>>;

export const DEFAULT_GRID_BREAKPOINTS: Required<GpGridBreakpointsConfig> = {
  xl: { minWidth: 1400, cols: 12 },
  lg: { minWidth: 1100, cols: 12 },
  md: { minWidth: 840, cols: 8 },
  sm: { minWidth: 560, cols: 6 },
  xs: { minWidth: 0, cols: 4 }
};

/**
 * Named device breakpoint key for multi-device responsive layouts.
 */
export type GpGridDeviceKey = 'desktop' | 'tablet' | 'mobile' | (string & {});

/**
 * Active device mode: 'auto' follows ResizeObserver container width; any device key locks to that authoring viewport.
 */
export type GpGridDeviceMode = 'auto' | GpGridDeviceKey;

/**
 * Configuration for a single device breakpoint (columns, optional rowHeight/gap, and authoring preview width).
 */
export interface GpGridDeviceConfig {
  minWidth: number;
  cols: number;
  rowHeight?: number;
  gap?: number;
  /** Optional simulated max-width in pixels when authoring this device on a larger screen */
  previewWidth?: number;
  label?: string;
}

export const DEFAULT_GRID_DEVICES: Record<string, GpGridDeviceConfig> = {
  desktop: { minWidth: 1024, cols: 12, label: 'Desktop' },
  tablet: { minWidth: 640, cols: 8, previewWidth: 768, label: 'Tablet' },
  mobile: { minWidth: 0, cols: 4, previewWidth: 390, label: 'Mobile' }
};

/**
 * Device-specific geometry and visibility placement for a single grid widget.
 */
export interface GpGridDeviceItemPlacement {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hidden?: boolean;
  locked?: boolean;
  fixed?: boolean;
}

/**
 * Portable, external-storage-ready multi-device responsive layout document (Schema v3).
 */
export interface GpGridResponsiveLayoutDocument {
  version: 3;
  schema: 'gp-grid-responsive-layout';
  updatedAt: string;
  breakpoints: Record<string, GpGridDeviceConfig>;
  /** Device keys explicitly customized by the user (pinned against desktop cascade overwrites) */
  customized: string[];
  /** Per-device widget placements keyed by device name */
  layouts: Record<string, GpGridDeviceItemPlacement[]>;
}

/**
 * Configuration options for a GpGrid instance.
 */
export interface GpGridOptions {
  /**
   * Total number of columns in the grid.
   * Default: 12.
   */
  columns?: number;

  /**
   * Height of each row in pixels.
   * Default: 80.
   */
  rowHeight?: number;

  /**
   * Spacing/gap between grid items in pixels.
   * Default: 16.
   */
  gap?: number;

  /**
   * Minimum rows rendered in the grid container.
   * Default: 1.
   */
  minRows?: number;

  /**
   * Maximum rows allowed in the grid.
   * Default: 1000.
   */
  maxRows?: number;

  /**
   * Compaction mode.
   * Default: 'vertical'.
   */
  compactType?: GpGridCompactType;

  /**
   * Whether to animate repositioning and realignment transitions.
   * Default: true.
   */
  animate?: boolean;

  /**
   * Read-only mode prevents all drag, resize, and delete operations.
   * Default: false.
   */
  readonly?: boolean;

  /**
   * Whether to display subtle grid column/row guide lines.
   * Default: false.
   */
  showGridLines?: boolean;
}

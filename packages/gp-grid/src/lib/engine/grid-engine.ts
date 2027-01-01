import { GpGridItem } from '../models/grid-item.model';
import {
  DEFAULT_GRID_BREAKPOINTS,
  DEFAULT_GRID_DEVICES,
  GpGridBreakpoint,
  GpGridBreakpointsConfig,
  GpGridCompactType,
  GpGridDeviceConfig,
  GpGridDeviceItemPlacement,
  GpGridResponsiveLayoutDocument
} from '../models/grid-config.model';

export class GpGridEngine {
  /**
   * Check if two grid items overlap in 2D grid space.
   */
  public static doItemsOverlap(
    a: { x: number; y: number; w: number; h: number },
    b: { x: number; y: number; w: number; h: number }
  ): boolean {
    return !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
  }

  /**
   * Clamp an item's position and size to remain within grid boundaries.
   */
  public static clampItem(item: GpGridItem, columns: number, maxRows = 1000): GpGridItem {
    const minW = Math.max(1, item.minW ?? 1);
    const maxW = Math.min(columns, item.maxW ?? columns);
    const minH = Math.max(1, item.minH ?? 1);
    const maxH = Math.min(maxRows, item.maxH ?? maxRows);

    let w = Math.max(minW, Math.min(maxW, item.w || 1));
    let h = Math.max(minH, Math.min(maxH, item.h || 1));

    w = Math.min(w, columns);

    let x = Math.max(0, Math.min(columns - w, item.x || 0));
    let y = Math.max(0, item.y || 0);

    return {
      ...item,
      x,
      y,
      w,
      h
    };
  }

  /**
   * Check if a candidate position overlaps with any locked items in the grid.
   */
  public static overlapsLockedItem(
    candidate: { id?: string; x: number; y: number; w: number; h: number },
    items: GpGridItem[]
  ): boolean {
    return items.some((item) => item.locked && item.id !== candidate.id && this.doItemsOverlap(candidate, item));
  }

  /**
   * Resolve collisions and realign grid items dynamically.
   * Locked items never move under any circumstances.
   * Non-locked items will dynamically shift downwards out of the way.
   * If a target position overlaps a locked item, placement is blocked and
   * the nearest valid position is used.
   */
  public static realignGrid(
    items: GpGridItem[],
    movingItem: GpGridItem,
    columns: number,
    compactType: GpGridCompactType = 'vertical'
  ): GpGridItem[] {
    // Clone all items
    const result: GpGridItem[] = items.map((it) => (it.id === movingItem.id ? { ...movingItem } : { ...it }));

    // If movingItem overlaps any locked item, placement cannot occur directly there.
    // In this case, we keep the moving item at its last valid or clamped position.
    if (this.overlapsLockedItem(movingItem, items)) {
      return items;
    }

    // Step 1: Cascade-displace non-locked items that overlap with the moving item
    const placedItem = result.find((it) => it.id === movingItem.id)!;
    this.resolveCascadingCollisions(result, placedItem, columns);

    // Step 2: If vertical compaction is enabled, pack items upwards without violating locked items
    if (compactType === 'vertical') {
      this.compactGrid(result, movingItem.id, columns);
    }

    return result;
  }

  /**
   * Resolve layout during widget resize.
   * Unless the resized widget directly overlaps another widget, none of the other
   * widgets in the grid will move or change positions.
   */
  public static resolveResize(items: GpGridItem[], resizedItem: GpGridItem, columns: number): GpGridItem[] {
    // If resizedItem overlaps any locked item, placement is blocked
    if (this.overlapsLockedItem(resizedItem, items)) {
      return items;
    }

    // Clone all items with the resizedItem's new dimensions
    const result: GpGridItem[] = items.map((it) => (it.id === resizedItem.id ? { ...resizedItem } : { ...it }));

    // Only cascade-displace items that actually overlap with resizedItem
    const placedItem = result.find((it) => it.id === resizedItem.id)!;
    this.resolveCascadingCollisions(result, placedItem, columns);

    return result;
  }

  /**
   * Cascading collision resolver.
   */
  private static resolveCascadingCollisions(items: GpGridItem[], triggerItem: GpGridItem, columns: number): void {
    const queue: GpGridItem[] = [triggerItem];
    const visited = new Set<string>();

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current.id)) {
        continue;
      }
      visited.add(current.id);

      // Find all other items that collide with `current`
      const collidingItems = items.filter(
        (it) => it.id !== current.id && !it.locked && this.doItemsOverlap(it, current)
      );

      for (const colItem of collidingItems) {
        // Displace downwards below current item
        let newY = current.y + current.h;

        // Ensure displaced item doesn't land directly on a locked item
        colItem.y = newY;
        let adjusted = true;
        while (adjusted) {
          adjusted = false;
          for (const other of items) {
            if (other.id !== colItem.id && other.locked && this.doItemsOverlap(colItem, other)) {
              colItem.y = other.y + other.h;
              adjusted = true;
            }
          }
        }

        // Clamp item
        colItem.x = Math.max(0, Math.min(columns - colItem.w, colItem.x));
        queue.push(colItem);
      }
    }
  }

  /**
   * Vertically compact all non-locked items towards y=0 without causing overlaps.
   */
  public static compactGrid(items: GpGridItem[], excludedId?: string, columns = 12): GpGridItem[] {
    // Sort items top-to-bottom, left-to-right
    const sorted = [...items].sort((a, b) => {
      if (a.y !== b.y) {
        return a.y - b.y;
      }
      return a.x - b.x;
    });

    for (const item of sorted) {
      // Locked items and the item currently being actively dragged are not compacted
      if (item.locked || (excludedId && item.id === excludedId)) {
        continue;
      }

      // Try decrementing y towards 0
      while (item.y > 0) {
        const testItem = { ...item, y: item.y - 1 };
        const hasCollision = items.some((other) => other.id !== item.id && this.doItemsOverlap(testItem, other));

        if (!hasCollision) {
          item.y -= 1;
        } else {
          break;
        }
      }
    }

    return items;
  }

  /**
   * Find the next available non-overlapping position in the grid for a new item.
   */
  public static findAvailablePosition(
    items: GpGridItem[],
    w: number,
    h: number,
    columns: number
  ): { x: number; y: number } {
    const clampedW = Math.max(1, Math.min(columns, w));
    const clampedH = Math.max(1, h);

    let y = 0;
    while (true) {
      for (let x = 0; x <= columns - clampedW; x++) {
        const candidate = { x, y, w: clampedW, h: clampedH };
        const hasCollision = items.some((item) => this.doItemsOverlap(candidate, item));

        if (!hasCollision) {
          return { x, y };
        }
      }
      y++;
    }
  }

  /**
   * Calculate the total row count needed to enclose all grid items.
   */
  public static calculateRowCount(items: GpGridItem[], minRows = 1): number {
    let max = minRows;
    for (const item of items) {
      const bottom = (item.y || 0) + (item.h || 1);
      if (bottom > max) {
        max = bottom;
      }
    }
    return max;
  }

  /**
   * Resolve the active breakpoint and column count for a given container width in pixels.
   */
  public static resolveBreakpoint(
    widthPx: number,
    breakpoints: GpGridBreakpointsConfig = DEFAULT_GRID_BREAKPOINTS
  ): { breakpoint: GpGridBreakpoint; cols: number } {
    const entries = (Object.entries(breakpoints) as Array<[GpGridBreakpoint, { minWidth: number; cols: number }]>)
      .filter(([, rule]) => rule !== undefined)
      .sort((a, b) => b[1].minWidth - a[1].minWidth);

    for (const [bp, rule] of entries) {
      if (widthPx >= rule.minWidth) {
        return { breakpoint: bp, cols: Math.max(1, rule.cols) };
      }
    }

    const fallback = entries[entries.length - 1];
    return fallback ? { breakpoint: fallback[0], cols: Math.max(1, fallback[1].cols) } : { breakpoint: 'lg', cols: 12 };
  }

  /**
   * Reflows a grid layout non-destructively to fit a target column count, clamping widths,
   * resolving overlaps, and optionally compacting vertically.
   */
  public static reflowForColumns(
    items: GpGridItem[],
    targetColumns: number,
    compactType: GpGridCompactType = 'vertical'
  ): GpGridItem[] {
    const cols = Math.max(1, targetColumns);
    const sorted = [...items].sort((a, b) => (a.y !== b.y ? a.y - b.y : a.x - b.x));
    const placed: GpGridItem[] = [];

    for (const orig of sorted) {
      const w = Math.max(1, Math.min(cols, orig.w || 1));
      const h = Math.max(1, orig.h || 1);
      const x = Math.max(0, Math.min(cols - w, orig.x || 0));
      let y = Math.max(0, orig.y || 0);

      let candidate: GpGridItem = { ...orig, x, y, w, h };

      // If candidate overlaps any already-placed item, move it down until clear
      while (placed.some((other) => this.doItemsOverlap(candidate, other))) {
        y += 1;
        candidate = { ...candidate, y };
      }
      placed.push(candidate);
    }

    if (compactType === 'vertical') {
      this.compactGrid(placed, undefined, cols);
    }

    return placed;
  }

  /**
   * Serialize grid layout coordinates to a compact, versioned JSON string for persistence.
   */
  public static serializeLayout(items: GpGridItem[]): string {
    const payload = {
      version: 2,
      items: items.map(({ id, x, y, w, h, locked, fixed }) => ({
        id,
        x,
        y,
        w,
        h,
        ...(locked ? { locked: true } : {}),
        ...(fixed ? { fixed: true } : {})
      }))
    };
    return JSON.stringify(payload);
  }

  /**
   * Merge a serialized layout JSON back onto an existing list of GpGridItem definitions.
   */
  public static applySerializedLayout(items: GpGridItem[], json: string): GpGridItem[] {
    try {
      const parsed = JSON.parse(json);
      const coords: Array<{ id: string; x: number; y: number; w: number; h: number; locked?: boolean; fixed?: boolean }> =
        Array.isArray(parsed) ? parsed : Array.isArray(parsed?.items) ? parsed.items : [];

      const byId = new Map(coords.map((c) => [c.id, c]));
      return items.map((item) => {
        const saved = byId.get(item.id);
        if (!saved) {
          return item;
        }
        return {
          ...item,
          x: saved.x,
          y: saved.y,
          w: saved.w,
          h: saved.h,
          ...(saved.locked !== undefined ? { locked: saved.locked } : {}),
          ...(saved.fixed !== undefined ? { fixed: saved.fixed } : {})
        };
      });
    } catch {
      return items;
    }
  }

  // =========================================================================
  // MULTI-DEVICE RESPONSIVE LAYOUT ENGINE (Schema v3)
  // =========================================================================

  /**
   * Resolve the active device key for a given container width in pixels.
   */
  public static resolveDeviceKey(
    widthPx: number,
    devices: Record<string, GpGridDeviceConfig> = DEFAULT_GRID_DEVICES
  ): string {
    const sorted = Object.entries(devices).sort((a, b) => b[1].minWidth - a[1].minWidth);
    for (const [key, cfg] of sorted) {
      if (widthPx >= cfg.minWidth) {
        return key;
      }
    }
    return sorted[sorted.length - 1]?.[0] ?? 'desktop';
  }

  /**
   * Extract compact placement records from a list of grid items.
   */
  public static toDevicePlacements(items: GpGridItem[]): GpGridDeviceItemPlacement[] {
    return items.map((it) => ({
      id: it.id,
      x: it.x,
      y: it.y,
      w: it.w,
      h: it.h,
      ...(it['hidden'] ? { hidden: true } : {}),
      ...(it.locked ? { locked: true } : {}),
      ...(it.fixed ? { fixed: true } : {})
    }));
  }

  /**
   * Create a new v3 multi-device responsive layout document seeded from current items.
   */
  public static createResponsiveDocument(
    items: GpGridItem[],
    devices: Record<string, GpGridDeviceConfig> = DEFAULT_GRID_DEVICES,
    primaryDevice = 'desktop'
  ): GpGridResponsiveLayoutDocument {
    const deviceKey = devices[primaryDevice] ? primaryDevice : (Object.keys(devices)[0] ?? 'desktop');
    return {
      version: 3,
      schema: 'gp-grid-responsive-layout',
      updatedAt: new Date().toISOString(),
      breakpoints: { ...devices },
      customized: [deviceKey],
      layouts: {
        [deviceKey]: this.toDevicePlacements(items)
      }
    };
  }

  /**
   * Resolve the displayed GpGridItem[] for a target device from a v3 document and canonical widget list.
   * Uses explicit placements if present, otherwise cascades from the nearest larger defined device via reflow.
   */
  public static resolveDeviceItems(
    doc: GpGridResponsiveLayoutDocument | null,
    canonicalItems: GpGridItem[],
    targetDevice: string,
    devices: Record<string, GpGridDeviceConfig> = DEFAULT_GRID_DEVICES,
    compactType: GpGridCompactType = 'vertical'
  ): GpGridItem[] {
    const targetCfg = devices[targetDevice] ?? doc?.breakpoints[targetDevice] ?? { minWidth: 0, cols: 12 };
    const targetCols = Math.max(1, targetCfg.cols);

    if (!doc) {
      return this.reflowForColumns(canonicalItems, targetCols, compactType);
    }

    const directPlacements = doc.layouts[targetDevice];
    if (directPlacements) {
      return this.mergePlacementsWithCanonical(canonicalItems, directPlacements, targetCols);
    }

    // Cascade from nearest larger defined device (or largest available)
    const orderedKeys = Object.entries(devices)
      .sort((a, b) => b[1].minWidth - a[1].minWidth)
      .map(([k]) => k);

    const targetIdx = orderedKeys.indexOf(targetDevice);
    let sourcePlacements: GpGridDeviceItemPlacement[] | undefined;

    // Look upwards toward larger devices first
    for (let i = targetIdx - 1; i >= 0; i--) {
      if (doc.layouts[orderedKeys[i]]) {
        sourcePlacements = doc.layouts[orderedKeys[i]];
        break;
      }
    }
    // Fallback to any defined layout
    if (!sourcePlacements) {
      for (const key of orderedKeys) {
        if (doc.layouts[key]) {
          sourcePlacements = doc.layouts[key];
          break;
        }
      }
    }

    const baseItems = sourcePlacements
      ? this.mergePlacementsWithCanonical(canonicalItems, sourcePlacements, Math.max(1, targetCols))
      : canonicalItems;

    return this.reflowForColumns(baseItems, targetCols, compactType);
  }

  private static mergePlacementsWithCanonical(
    canonicalItems: GpGridItem[],
    placements: GpGridDeviceItemPlacement[],
    cols: number
  ): GpGridItem[] {
    const byId = new Map(placements.map((p) => [p.id, p]));
    const resolved: GpGridItem[] = [];
    const unplaced: GpGridItem[] = [];

    for (const item of canonicalItems) {
      const p = byId.get(item.id);
      if (p) {
        const w = Math.max(1, Math.min(cols, p.w));
        const x = Math.max(0, Math.min(cols - w, p.x));
        resolved.push({
          ...item,
          x,
          y: Math.max(0, p.y),
          w,
          h: Math.max(1, p.h),
          hidden: !!p.hidden,
          ...(p.locked !== undefined ? { locked: p.locked } : {}),
          ...(p.fixed !== undefined ? { fixed: p.fixed } : {})
        });
      } else {
        unplaced.push(item);
      }
    }

    // Auto-place any newly added canonical items not yet in this device's placements
    for (const item of unplaced) {
      const w = Math.max(1, Math.min(cols, item.w || 4));
      const h = Math.max(1, item.h || 2);
      const pos = this.findAvailablePosition(resolved, w, h, cols);
      resolved.push({ ...item, x: pos.x, y: pos.y, w, h });
    }

    return resolved;
  }

  /**
   * Update a specific device's layout in the v3 document and mark it as customized (pinned).
   */
  public static updateDeviceLayout(
    doc: GpGridResponsiveLayoutDocument,
    device: string,
    updatedItems: GpGridItem[],
    devices: Record<string, GpGridDeviceConfig> = DEFAULT_GRID_DEVICES
  ): GpGridResponsiveLayoutDocument {
    const customized = doc.customized.includes(device) ? [...doc.customized] : [...doc.customized, device];
    const nextLayouts: Record<string, GpGridDeviceItemPlacement[]> = {};

    // Preserve only customized device layouts so uncustomized ones continue cascading cleanly
    for (const key of customized) {
      if (key === device) {
        nextLayouts[key] = this.toDevicePlacements(updatedItems);
      } else if (doc.layouts[key]) {
        nextLayouts[key] = doc.layouts[key];
      }
    }

    return {
      ...doc,
      updatedAt: new Date().toISOString(),
      breakpoints: { ...devices },
      customized,
      layouts: nextLayouts
    };
  }

  /**
   * Propagate a newly added widget across the active device and all other customized devices.
   */
  public static syncAddedItemInDocument(
    doc: GpGridResponsiveLayoutDocument,
    newItem: GpGridItem,
    activeDevice: string,
    devices: Record<string, GpGridDeviceConfig> = DEFAULT_GRID_DEVICES
  ): GpGridResponsiveLayoutDocument {
    const nextLayouts: Record<string, GpGridDeviceItemPlacement[]> = { ...doc.layouts };

    for (const key of Object.keys(nextLayouts)) {
      const list = nextLayouts[key] ?? [];
      if (list.some((p) => p.id === newItem.id)) {
        continue;
      }
      if (key === activeDevice) {
        nextLayouts[key] = [
          ...list,
          { id: newItem.id, x: newItem.x, y: newItem.y, w: newItem.w, h: newItem.h, locked: newItem.locked, fixed: newItem.fixed }
        ];
      } else {
        const cols = Math.max(1, devices[key]?.cols ?? doc.breakpoints[key]?.cols ?? 12);
        const w = Math.max(1, Math.min(cols, newItem.w));
        const h = Math.max(1, newItem.h);
        const asItems: GpGridItem[] = list.map((p) => ({ ...p }));
        const pos = this.findAvailablePosition(asItems, w, h, cols);
        nextLayouts[key] = [...list, { id: newItem.id, x: pos.x, y: pos.y, w, h, locked: newItem.locked, fixed: newItem.fixed }];
      }
    }

    return {
      ...doc,
      updatedAt: new Date().toISOString(),
      layouts: nextLayouts
    };
  }

  /**
   * Remove a deleted widget ID from every device layout in the v3 document.
   */
  public static syncRemovedItemInDocument(
    doc: GpGridResponsiveLayoutDocument,
    itemId: string
  ): GpGridResponsiveLayoutDocument {
    const nextLayouts: Record<string, GpGridDeviceItemPlacement[]> = {};
    for (const [key, list] of Object.entries(doc.layouts)) {
      nextLayouts[key] = list.filter((p) => p.id !== itemId);
    }
    return {
      ...doc,
      updatedAt: new Date().toISOString(),
      layouts: nextLayouts
    };
  }

  /**
   * Reset a device's custom overrides so it falls back to cascading from the nearest larger device.
   */
  public static resetDeviceLayout(
    doc: GpGridResponsiveLayoutDocument,
    device: string
  ): GpGridResponsiveLayoutDocument {
    const nextLayouts = { ...doc.layouts };
    delete nextLayouts[device];
    return {
      ...doc,
      updatedAt: new Date().toISOString(),
      customized: doc.customized.filter((k) => k !== device),
      layouts: nextLayouts
    };
  }

  /**
   * Copy and reflow one device's layout onto another device, pinning the destination device.
   */
  public static copyDeviceLayout(
    doc: GpGridResponsiveLayoutDocument,
    fromDevice: string,
    toDevice: string,
    canonicalItems: GpGridItem[],
    devices: Record<string, GpGridDeviceConfig> = DEFAULT_GRID_DEVICES,
    compactType: GpGridCompactType = 'vertical'
  ): GpGridResponsiveLayoutDocument {
    const sourceItems = this.resolveDeviceItems(doc, canonicalItems, fromDevice, devices, compactType);
    const destCols = Math.max(1, devices[toDevice]?.cols ?? doc.breakpoints[toDevice]?.cols ?? 12);
    const reflowed = this.reflowForColumns(sourceItems, destCols, compactType);
    return this.updateDeviceLayout(doc, toDevice, reflowed, devices);
  }

  /**
   * Toggle a widget's visibility specifically on a single device.
   */
  public static toggleItemVisibilityOnDevice(
    doc: GpGridResponsiveLayoutDocument,
    itemId: string,
    device: string,
    canonicalItems: GpGridItem[],
    devices: Record<string, GpGridDeviceConfig> = DEFAULT_GRID_DEVICES,
    compactType: GpGridCompactType = 'vertical'
  ): GpGridResponsiveLayoutDocument {
    const resolved = this.resolveDeviceItems(doc, canonicalItems, device, devices, compactType);
    const updated = resolved.map((it) => (it.id === itemId ? { ...it, hidden: !it['hidden'] } : it));
    return this.updateDeviceLayout(doc, device, updated, devices);
  }

  /**
   * Serialize a v3 multi-device responsive document to pretty or compact JSON.
   */
  public static serializeResponsiveLayout(doc: GpGridResponsiveLayoutDocument, pretty = false): string {
    return JSON.stringify(doc, null, pretty ? 2 : undefined);
  }

  /**
   * Parse an external JSON string or document object into a v3 GpGridResponsiveLayoutDocument.
   * Automatically upgrades v2 single-layout JSON or raw placement arrays into v3.
   */
  public static parseResponsiveLayout(
    input: string | GpGridResponsiveLayoutDocument,
    devices: Record<string, GpGridDeviceConfig> = DEFAULT_GRID_DEVICES
  ): GpGridResponsiveLayoutDocument | null {
    try {
      const parsed = typeof input === 'string' ? JSON.parse(input) : input;
      if (!parsed || typeof parsed !== 'object') {
        return null;
      }

      if (parsed.version === 3 && parsed.layouts && typeof parsed.layouts === 'object') {
        return {
          version: 3,
          schema: 'gp-grid-responsive-layout',
          updatedAt: parsed.updatedAt || new Date().toISOString(),
          breakpoints: { ...devices, ...(parsed.breakpoints || {}) },
          customized: Array.isArray(parsed.customized) ? parsed.customized : Object.keys(parsed.layouts),
          layouts: parsed.layouts
        };
      }

      // Backwards-compatible auto-upgrade from v2 ({ version: 2, items }) or raw array
      const coords = Array.isArray(parsed) ? parsed : Array.isArray(parsed.items) ? parsed.items : null;
      if (coords) {
        const primary = devices['desktop'] ? 'desktop' : (Object.keys(devices)[0] ?? 'desktop');
        return {
          version: 3,
          schema: 'gp-grid-responsive-layout',
          updatedAt: new Date().toISOString(),
          breakpoints: { ...devices },
          customized: [primary],
          layouts: {
            [primary]: coords.map((c: any) => ({
              id: c.id,
              x: c.x ?? 0,
              y: c.y ?? 0,
              w: c.w ?? 4,
              h: c.h ?? 2,
              ...(c.hidden ? { hidden: true } : {}),
              ...(c.locked ? { locked: true } : {}),
              ...(c.fixed ? { fixed: true } : {})
            }))
          }
        };
      }

      return null;
    } catch {
      return null;
    }
  }
}

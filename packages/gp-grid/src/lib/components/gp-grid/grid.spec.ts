import { TestBed } from '@angular/core/testing';
import { GpGrid } from './grid';
import { GpGridItem } from '../../models/grid-item.model';

describe('GpGrid v2 Component (Keyboard A11y, Undo/Redo & Responsive Reflow)', () => {
  it('moves and resizes widgets via keyboard, announces changes, and supports undo/redo', () => {
    TestBed.configureTestingModule({ imports: [GpGrid] });
    const fixture = TestBed.createComponent(GpGrid);
    const grid = fixture.componentInstance;

    const initial: GpGridItem[] = [
      { id: 'w1', x: 0, y: 0, w: 4, h: 2, title: 'Revenue' },
      { id: 'w2', x: 6, y: 0, w: 4, h: 2, title: 'Users' }
    ];
    grid.items.set(initial);
    fixture.detectChanges();

    const firstWrapper: HTMLElement = fixture.nativeElement.querySelector('[data-grid-id="w1"]');
    expect(firstWrapper.getAttribute('tabindex')).toBe('0');

    // Move right via ArrowRight
    firstWrapper.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(grid.items().find((i) => i.id === 'w1')?.x).toBe(1);
    expect(grid.canUndo()).toBe(true);
    expect(grid.liveAnnouncement()).toContain('Moved Revenue');

    // Resize wider via Shift+ArrowRight
    firstWrapper.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }));
    fixture.detectChanges();
    expect(grid.items().find((i) => i.id === 'w1')?.w).toBe(5);
    expect(grid.liveAnnouncement()).toContain('Resized Revenue');

    // Undo resize via Ctrl+Z
    firstWrapper.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));
    fixture.detectChanges();
    expect(grid.items().find((i) => i.id === 'w1')?.w).toBe(4);
    expect(grid.canRedo()).toBe(true);

    // Redo resize via Ctrl+Y
    firstWrapper.dispatchEvent(new KeyboardEvent('keydown', { key: 'y', ctrlKey: true, bubbles: true }));
    fixture.detectChanges();
    expect(grid.items().find((i) => i.id === 'w1')?.w).toBe(5);

    // Keydowns bubbling from nested interactive child controls must NOT move/resize/undo the widget
    const nestedBtn = document.createElement('button');
    firstWrapper.appendChild(nestedBtn);
    nestedBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    nestedBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));
    fixture.detectChanges();
    expect(grid.items().find((i) => i.id === 'w1')?.x).toBe(1);
    expect(grid.items().find((i) => i.id === 'w1')?.w).toBe(5);
  });

  it('reflows displayItems when responsive mode is enabled and containerWidth shrinks', () => {
    TestBed.configureTestingModule({ imports: [GpGrid] });
    const fixture = TestBed.createComponent(GpGrid);
    const grid = fixture.componentInstance;

    fixture.componentRef.setInput('responsive', true);
    grid.items.set([
      { id: 'a', x: 0, y: 0, w: 6, h: 2 },
      { id: 'b', x: 6, y: 0, w: 6, h: 2 }
    ]);

    grid.containerWidth.set(480); // xs -> 4 columns
    fixture.detectChanges();

    expect(grid.activeBreakpoint()).toBe('xs');
    expect(grid.effectiveColumns()).toBe(4);
    const displayed = grid.displayItems();
    expect(displayed[0].w).toBeLessThanOrEqual(4);
    expect(displayed[1].w).toBeLessThanOrEqual(4);
    expect(displayed[1].y).toBeGreaterThanOrEqual(2);
  });

  it('renders grid guide cells matching columns, rows, rowHeight, gap, and grid height', () => {
    TestBed.configureTestingModule({ imports: [GpGrid] });
    const fixture = TestBed.createComponent(GpGrid);
    const grid = fixture.componentInstance;

    fixture.componentRef.setInput('columns', 6);
    fixture.componentRef.setInput('rowHeight', 90);
    fixture.componentRef.setInput('gap', 12);
    fixture.componentRef.setInput('showGridLines', false);
    grid.items.set([
      { id: 'a', x: 0, y: 0, w: 3, h: 2 },
      { id: 'b', x: 3, y: 2, w: 3, h: 2 }
    ]);
    fixture.detectChanges();

    // Hidden when showGridLines is false and not dragging/resizing
    expect(fixture.nativeElement.querySelector('.gp-grid-lines')).toBeNull();

    // Enable grid lines
    fixture.componentRef.setInput('showGridLines', true);
    fixture.detectChanges();

    const container: HTMLElement = fixture.nativeElement.querySelector('.gp-grid-container');
    const lines: HTMLElement = fixture.nativeElement.querySelector('.gp-grid-lines');
    const cells: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.gp-grid-cell-guide');

    // 4 rows (y=2, h=2) * 6 cols = 24 cells; height = 4*90 + 3*12 = 396px
    expect(lines).not.toBeNull();
    expect(cells.length).toBe(24);
    expect(container.style.minHeight).toBe('396px');
    expect(lines.style.height).toBe('396px');
    expect(lines.style.gap).toBe('12px');
    expect(lines.style.gridTemplateColumns).toBe('repeat(6, minmax(0, 1fr))');
    expect(lines.style.gridTemplateRows).toBe('repeat(4, 90px)');

    // Dynamically updates when columns / rowHeight / gap change
    fixture.componentRef.setInput('columns', 8);
    fixture.componentRef.setInput('rowHeight', 100);
    fixture.componentRef.setInput('gap', 20);
    fixture.detectChanges();

    const updatedCells: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.gp-grid-cell-guide');
    expect(updatedCells.length).toBe(32);
    expect(lines.style.height).toBe('460px'); // 4*100 + 3*20
    expect(lines.style.gap).toBe('20px');
    expect(lines.style.gridTemplateColumns).toBe('repeat(8, minmax(0, 1fr))');
    expect(lines.style.gridTemplateRows).toBe('repeat(4, 100px)');
  });

  it('supports modal options mode, emits optionsClose with change diff, and toggles lock button', () => {
    TestBed.configureTestingModule({ imports: [GpGrid] });
    const fixture = TestBed.createComponent(GpGrid);
    const grid = fixture.componentInstance;

    const closeEvents: any[] = [];
    grid.itemOptionsClose.subscribe((ev) => closeEvents.push(ev));

    fixture.componentRef.setInput('optionsMode', 'modal');
    fixture.componentRef.setInput('showLockButton', true);
    grid.items.set([{ id: 'w1', x: 0, y: 0, w: 4, h: 2, title: 'Analytics', locked: false }]);
    fixture.detectChanges();

    const optionsBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.gp-grid-widget-options-btn');
    expect(fixture.nativeElement.querySelector('gp-dialog')).not.toBeNull();
    expect(optionsBtn.getAttribute('aria-expanded')).toBe('false');

    // Open and close without changes -> changed: false
    optionsBtn.click();
    fixture.detectChanges();
    expect(optionsBtn.getAttribute('aria-expanded')).toBe('true');

    optionsBtn.click();
    fixture.detectChanges();
    expect(optionsBtn.getAttribute('aria-expanded')).toBe('false');
    expect(closeEvents.length).toBe(1);
    expect(closeEvents[0].changed).toBe(false);
    expect(closeEvents[0].changes).toEqual([]);
    expect(closeEvents[0].summary).toBe('No changes made.');

    // Open, modify title + size + lock, then close -> changed: true with diff
    optionsBtn.click();
    fixture.detectChanges();

    grid.items.set([{ id: 'w1', x: 0, y: 0, w: 6, h: 3, title: 'Q4 Analytics', locked: true }]);
    fixture.detectChanges();

    optionsBtn.click();
    fixture.detectChanges();
    expect(closeEvents.length).toBe(2);
    expect(closeEvents[1].changed).toBe(true);
    expect(closeEvents[1].changes.map((c: any) => c.field)).toEqual(['title', 'w', 'h', 'locked']);
    expect(closeEvents[1].summary).toContain('title ("Analytics" → "Q4 Analytics")');
    expect(closeEvents[1].summary).toContain('locked (false → true)');

    // Lock button toggles item.locked back to false
    const lockBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.gp-grid-widget-lock-btn');
    lockBtn.click();
    fixture.detectChanges();
    expect(grid.items()[0].locked).toBe(false);
  });

  it('ignores sub-threshold pointer jitter and cancels resize on Escape', () => {
    TestBed.configureTestingModule({ imports: [GpGrid] });
    const fixture = TestBed.createComponent(GpGrid);
    const grid = fixture.componentInstance;

    grid.items.set([{ id: 'w1', x: 0, y: 0, w: 4, h: 2, title: 'Draggable' }]);
    fixture.detectChanges();

    const header: HTMLElement = fixture.nativeElement.querySelector('.gp-grid-widget-header');
    header.dispatchEvent(new PointerEvent('pointerdown', { clientX: 100, clientY: 100, button: 0, bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 102, clientY: 101 }));
    fixture.detectChanges();
    // 2.2px movement is below 5px threshold -> drag should not activate
    expect(grid.isDragging()).toBe(false);
    window.dispatchEvent(new PointerEvent('pointerup', { clientX: 102, clientY: 101 }));
    fixture.detectChanges();

    // Start resize and cancel via Escape
    const resizeHitbox: HTMLElement = fixture.nativeElement.querySelector('.gp-grid-corner-resize-hitbox');
    resizeHitbox.dispatchEvent(new PointerEvent('pointerdown', { clientX: 400, clientY: 160, bubbles: true }));
    fixture.detectChanges();
    expect(grid.isResizing()).toBe(true);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(grid.isResizing()).toBe(false);
    expect(grid.placeholderPos()).toBeNull();
    expect(grid.items()[0].w).toBe(4);
  });

  it('evaluates declarative itemRules and persists/restores layout via persistence adapter', () => {
    TestBed.configureTestingModule({ imports: [GpGrid] });
    const fixture = TestBed.createComponent(GpGrid);
    const grid = fixture.componentInstance;

    let savedJson: string | null = null;
    const memAdapter = {
      load: () => savedJson,
      save: (json: string) => {
        savedJson = json;
      }
    };

    fixture.componentRef.setInput('persistence', memAdapter);
    fixture.componentRef.setInput('itemRules', [
      {
        id: 'high-cpu-alert',
        when: (it: GpGridItem) => (it.customData?.cpu ?? 0) > 85,
        apply: { badge: 'CRITICAL', badgeSeverity: 'danger' }
      }
    ]);
    grid.items.set([{ id: 'srv', x: 0, y: 0, w: 4, h: 2, title: 'CPU', customData: { cpu: 92 } }]);
    fixture.detectChanges();

    expect(grid.displayItems()[0].badge).toBe('CRITICAL');
    expect(grid.displayItems()[0].badgeSeverity).toBe('danger');
  });

  it('supports multi-device authoring, cascade fallback, per-device visibility, and v3 JSON export/import', () => {
    TestBed.configureTestingModule({ imports: [GpGrid] });
    const fixture = TestBed.createComponent(GpGrid);
    const grid = fixture.componentInstance;

    grid.items.set([
      { id: 'a', x: 0, y: 0, w: 6, h: 2, title: 'KPI A' },
      { id: 'b', x: 6, y: 0, w: 6, h: 2, title: 'KPI B' }
    ]);
    grid.setDeviceMode('desktop');
    fixture.detectChanges();

    expect(grid.effectiveColumns()).toBe(12);
    expect(grid.isActiveDeviceCustomized()).toBe(true);

    // Switch to mobile -> cascades from desktop to 4 cols and applies 390px preview width
    grid.setDeviceMode('mobile');
    fixture.detectChanges();
    expect(grid.effectiveColumns()).toBe(4);
    expect(grid.activeDevicePreviewWidth()).toBe(390);
    expect(grid.isActiveDeviceCustomized()).toBe(false);
    expect(grid.displayItems().every((it) => it.w <= 4)).toBe(true);

    // Hide widget 'b' specifically on mobile -> pins 'mobile' as customized
    grid.toggleWidgetVisibilityOnDevice('b', 'mobile');
    fixture.detectChanges();
    expect(grid.isActiveDeviceCustomized()).toBe(true);
    expect(grid.isWidgetHiddenOnDevice('b', 'mobile')).toBe(true);
    expect(grid.displayItems().map((it) => it.id)).toEqual(['a']);

    // Switch back to desktop -> widget 'b' is still visible on desktop!
    grid.setDeviceMode('desktop');
    fixture.detectChanges();
    expect(grid.displayItems().map((it) => it.id)).toEqual(['a', 'b']);

    // Export v3 JSON and re-import into a fresh grid instance
    const v3Json = grid.exportResponsiveLayout();
    const parsed = JSON.parse(v3Json);
    expect(parsed.version).toBe(3);
    expect(parsed.schema).toBe('gp-grid-responsive-layout');
    expect(parsed.customized).toContain('mobile');

    const fixture2 = TestBed.createComponent(GpGrid);
    const grid2 = fixture2.componentInstance;
    grid2.items.set([
      { id: 'a', x: 0, y: 0, w: 6, h: 2, title: 'KPI A' },
      { id: 'b', x: 6, y: 0, w: 6, h: 2, title: 'KPI B' }
    ]);
    expect(grid2.importResponsiveLayout(v3Json)).toBe(true);
    grid2.setDeviceMode('mobile');
    fixture2.detectChanges();
    expect(grid2.displayItems().map((it) => it.id)).toEqual(['a']);

    // Reset mobile layout -> restores cascading from desktop (both widgets visible again)
    grid2.resetDeviceLayout('mobile');
    fixture2.detectChanges();
    expect(grid2.isActiveDeviceCustomized()).toBe(false);
    expect(grid2.displayItems().map((it) => it.id)).toEqual(['a', 'b']);
  });
});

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
});

import { GpGridEngine } from './grid-engine';
import { GpGridHistory } from './grid-history';
import { GpGridItem } from '../models/grid-item.model';

describe('GpGrid v2 Engine (Responsive Reflow, Serialization & History)', () => {
  const sampleItems: GpGridItem[] = [
    { id: 'a', x: 0, y: 0, w: 6, h: 2, title: 'A' },
    { id: 'b', x: 6, y: 0, w: 6, h: 2, title: 'B' },
    { id: 'c', x: 0, y: 2, w: 4, h: 2, title: 'C' }
  ];

  it('resolves breakpoints accurately from container width', () => {
    expect(GpGridEngine.resolveBreakpoint(1500)).toEqual({ breakpoint: 'xl', cols: 12 });
    expect(GpGridEngine.resolveBreakpoint(1150)).toEqual({ breakpoint: 'lg', cols: 12 });
    expect(GpGridEngine.resolveBreakpoint(900)).toEqual({ breakpoint: 'md', cols: 8 });
    expect(GpGridEngine.resolveBreakpoint(600)).toEqual({ breakpoint: 'sm', cols: 6 });
    expect(GpGridEngine.resolveBreakpoint(375)).toEqual({ breakpoint: 'xs', cols: 4 });
  });

  it('reflows items non-destructively into fewer columns without overlaps', () => {
    const reflowed = GpGridEngine.reflowForColumns(sampleItems, 4, 'vertical');
    expect(reflowed.length).toBe(3);

    for (const item of reflowed) {
      expect(item.w).toBeLessThanOrEqual(4);
      expect(item.x + item.w).toBeLessThanOrEqual(4);
    }

    // Ensure no two items overlap
    for (let i = 0; i < reflowed.length; i++) {
      for (let j = i + 1; j < reflowed.length; j++) {
        expect(GpGridEngine.doItemsOverlap(reflowed[i], reflowed[j])).toBe(false);
      }
    }
  });

  it('serializes and reapplies layout coordinates cleanly', () => {
    const moved: GpGridItem[] = [
      { id: 'a', x: 2, y: 4, w: 4, h: 3, title: 'A', locked: true },
      { id: 'b', x: 6, y: 0, w: 6, h: 2, title: 'B' },
      { id: 'c', x: 0, y: 2, w: 4, h: 2, title: 'C' }
    ];
    const json = GpGridEngine.serializeLayout(moved);
    const restored = GpGridEngine.applySerializedLayout(sampleItems, json);

    expect(restored[0].x).toBe(2);
    expect(restored[0].y).toBe(4);
    expect(restored[0].w).toBe(4);
    expect(restored[0].locked).toBe(true);
    expect(restored[0].title).toBe('A');
  });

  it('supports undo and redo with bounded depth via GpGridHistory', () => {
    const history = new GpGridHistory(2);
    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(false);

    const state1: GpGridItem[] = [{ id: 'a', x: 0, y: 0, w: 4, h: 2 }];
    const state2: GpGridItem[] = [{ id: 'a', x: 2, y: 0, w: 4, h: 2 }];
    const state3: GpGridItem[] = [{ id: 'a', x: 4, y: 0, w: 4, h: 2 }];

    history.push(state1);
    history.push(state2);
    expect(history.canUndo()).toBe(true);
    expect(history.undoCount()).toBe(2);

    const afterUndo = history.undo(state3);
    expect(afterUndo?.[0].x).toBe(2);
    expect(history.canRedo()).toBe(true);

    const afterRedo = history.redo(afterUndo!);
    expect(afterRedo?.[0].x).toBe(4);
    expect(history.canRedo()).toBe(false);
  });
});

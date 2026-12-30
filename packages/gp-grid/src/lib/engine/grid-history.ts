/**
 * @file grid-history.ts
 * Signal-driven Undo / Redo layout history manager for @generatedpixel/gp-grid.
 */

import { signal, computed } from '@angular/core';
import { GpGridItem } from '../models/grid-item.model';

export class GpGridHistory {
  private readonly past = signal<GpGridItem[][]>([]);
  private readonly future = signal<GpGridItem[][]>([]);

  /** Maximum number of undo snapshots retained. Default: 50. */
  public readonly maxDepth: number;

  /** True when at least one snapshot can be undone. */
  public readonly canUndo = computed(() => this.past().length > 0);

  /** True when at least one undone snapshot can be redone. */
  public readonly canRedo = computed(() => this.future().length > 0);

  /** Current undo stack depth. */
  public readonly undoCount = computed(() => this.past().length);

  /** Current redo stack depth. */
  public readonly redoCount = computed(() => this.future().length);

  constructor(maxDepth = 50) {
    this.maxDepth = Math.max(1, maxDepth);
  }

  /**
   * Record the layout state prior to a mutation, clearing any redo stack.
   */
  public push(snapshot: GpGridItem[]): void {
    const cloned = snapshot.map((item) => ({ ...item }));
    this.past.update((stack) => {
      const next = [...stack, cloned];
      return next.length > this.maxDepth ? next.slice(next.length - this.maxDepth) : next;
    });
    this.future.set([]);
  }

  /**
   * Undo the most recent mutation, pushing `current` onto the redo stack and returning the previous layout.
   */
  public undo(current: GpGridItem[]): GpGridItem[] | null {
    const stack = this.past();
    if (stack.length === 0) {
      return null;
    }
    const previous = stack[stack.length - 1];
    this.past.set(stack.slice(0, -1));
    this.future.update((f) => [...f, current.map((item) => ({ ...item }))]);
    return previous.map((item) => ({ ...item }));
  }

  /**
   * Redo the most recently undone mutation, pushing `current` onto the undo stack and returning the next layout.
   */
  public redo(current: GpGridItem[]): GpGridItem[] | null {
    const stack = this.future();
    if (stack.length === 0) {
      return null;
    }
    const next = stack[stack.length - 1];
    this.future.set(stack.slice(0, -1));
    this.past.update((p) => [...p, current.map((item) => ({ ...item }))]);
    return next.map((item) => ({ ...item }));
  }

  /**
   * Clear both undo and redo stacks.
   */
  public clear(): void {
    this.past.set([]);
    this.future.set([]);
  }
}

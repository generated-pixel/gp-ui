import { signal, computed } from '@angular/core';

/**
 * Shared signal-based selection model for gp-table, gp-listbox, gp-tree, gp-select, and gp-data-view.
 * Supports single/multiple modes, Shift+Click range selection, and custom equality comparators.
 */
export class GpSelectionModel<T> {
  private readonly _selected = signal<T[]>([]);

  public readonly selected = this._selected.asReadonly();
  public readonly count = computed(() => this._selected().length);
  public readonly isEmpty = computed(() => this._selected().length === 0);

  constructor(
    public readonly multiple = false,
    initialValues: T[] = [],
    private readonly compareWith: (a: T, b: T) => boolean = (a, b) => a === b
  ) {
    if (initialValues.length > 0) {
      this._selected.set(multiple ? [...initialValues] : [initialValues[0]]);
    }
  }

  public isSelected(value: T): boolean {
    return this._selected().some((item) => this.compareWith(item, value));
  }

  public select(...values: T[]): void {
    if (values.length === 0) {
      return;
    }
    if (!this.multiple) {
      this._selected.set([values[values.length - 1]]);
      return;
    }
    this._selected.update((curr) => {
      const next = [...curr];
      for (const v of values) {
        if (!next.some((item) => this.compareWith(item, v))) {
          next.push(v);
        }
      }
      return next;
    });
  }

  public deselect(...values: T[]): void {
    if (values.length === 0) {
      return;
    }
    this._selected.update((curr) => curr.filter((item) => !values.some((v) => this.compareWith(item, v))));
  }

  public toggle(value: T): void {
    if (this.isSelected(value)) {
      this.deselect(value);
    } else {
      this.select(value);
    }
  }

  public selectRange(allItems: T[], startIndex: number, endIndex: number): void {
    if (!this.multiple || allItems.length === 0) {
      return;
    }
    const low = Math.max(0, Math.min(startIndex, endIndex));
    const high = Math.min(allItems.length - 1, Math.max(startIndex, endIndex));
    this.select(...allItems.slice(low, high + 1));
  }

  public clear(): void {
    this._selected.set([]);
  }
}

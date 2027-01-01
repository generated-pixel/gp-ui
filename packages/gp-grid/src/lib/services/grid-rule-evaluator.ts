import { GpGridItem } from '../models/grid-item.model';

export interface GpGridItemRule {
  id: string;
  /** Optional item ID filter; if omitted, evaluates against all grid items */
  itemId?: string;
  /** Predicate that determines whether the rule activates for an item */
  when: (item: GpGridItem) => boolean;
  /** Patch applied to the item when `when(item)` returns true */
  apply: Partial<Pick<GpGridItem, 'badge' | 'badgeSeverity' | 'locked' | 'customClass'>>;
}

/**
 * Declaratively applies reactive dashboard rules onto GpGrid items (e.g. threshold alerts, auto-locking).
 */
export function evaluateGridItemRules(items: GpGridItem[], rules: GpGridItemRule[]): GpGridItem[] {
  if (!rules || rules.length === 0) {
    return items;
  }

  return items.map((item) => {
    let next = item;
    for (const rule of rules) {
      if (rule.itemId && rule.itemId !== item.id) {
        continue;
      }
      if (rule.when(next)) {
        next = { ...next, ...rule.apply };
      }
    }
    return next;
  });
}

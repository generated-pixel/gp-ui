import { Injectable, signal, computed, inject, untracked } from '@angular/core';
import { GpPlatformService } from '../services/platform.service';

export interface GpOverlayStackEntry {
  id: string;
  triggerElement?: HTMLElement | null;
  onClose?: () => void;
}

/**
 * Coordinates stacked overlays (dialogs, drawers, bottom sheets, command palettes, popovers)
 * so Escape targets only the topmost overlay and focus returns to its trigger element on close.
 */
@Injectable({
  providedIn: 'root'
})
export class GpOverlayStackService {
  private readonly platform = inject(GpPlatformService);
  private readonly _stack = signal<GpOverlayStackEntry[]>([]);
  private readonly handledEscapeEvents = new WeakSet<Event>();

  public readonly stack = this._stack.asReadonly();
  public readonly count = computed(() => this._stack().length);
  public readonly top = computed<GpOverlayStackEntry | null>(() => {
    const list = this._stack();
    return list.length > 0 ? list[list.length - 1] : null;
  });

  public push(id: string, onClose?: () => void, triggerElement?: HTMLElement | null): void {
    const activeTrigger =
      triggerElement !== undefined
        ? triggerElement
        : this.platform.isBrowser && this.platform.document?.activeElement instanceof HTMLElement
          ? this.platform.document.activeElement
          : null;

    this._stack.update((list) => [...list.filter((e) => e.id !== id), { id, triggerElement: activeTrigger, onClose }]);
  }

  public pop(id: string, restoreFocus = true): void {
    const list = untracked(() => this._stack());
    const entry = list.find((e) => e.id === id);
    if (!entry) {
      return;
    }

    this._stack.set(list.filter((e) => e.id !== id));

    if (this.platform.isBrowser && restoreFocus && entry.triggerElement && typeof entry.triggerElement.focus === 'function') {
      queueMicrotask(() => {
        if (entry.triggerElement && this.platform.document?.body?.contains(entry.triggerElement)) {
          entry.triggerElement.focus();
        }
      });
    }
  }

  public isTopmost(id: string): boolean {
    const t = untracked(() => this.top());
    return t === null || t.id === id;
  }

  /**
   * Atomically checks whether `id` is the topmost overlay for a given Escape event and marks
   * that event as consumed so lower overlays in the same DOM dispatch do not also close.
   */
  public consumeEscape(id: string, event?: Event): boolean {
    if (event && this.handledEscapeEvents.has(event)) {
      return false;
    }
    if (!this.isTopmost(id)) {
      return false;
    }
    if (event) {
      this.handledEscapeEvents.add(event);
    }
    return true;
  }

  public closeTop(): boolean {
    const t = this.top();
    if (!t) {
      return false;
    }
    t.onClose?.();
    return true;
  }
}

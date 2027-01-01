import { Injectable, PLATFORM_ID, inject, DOCUMENT } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Shared SSR-safe platform abstraction for DOM, storage, media queries, and ResizeObserver across gp-ui packages.
 */
@Injectable({
  providedIn: 'root'
})
export class GpPlatformService {
  private readonly platformId = inject(PLATFORM_ID);
  public readonly document = inject(DOCUMENT);
  public readonly isBrowser = isPlatformBrowser(this.platformId);

  public get window(): Window | null {
    return this.isBrowser ? this.document.defaultView : null;
  }

  public storageGet(key: string, type: 'local' | 'session' = 'local'): string | null {
    if (!this.isBrowser) {
      return null;
    }
    try {
      const store = type === 'session' ? window.sessionStorage : window.localStorage;
      return store.getItem(key);
    } catch {
      return null;
    }
  }

  public storageSet(key: string, value: string, type: 'local' | 'session' = 'local'): boolean {
    if (!this.isBrowser) {
      return false;
    }
    try {
      const store = type === 'session' ? window.sessionStorage : window.localStorage;
      store.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  public storageRemove(key: string, type: 'local' | 'session' = 'local'): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      const store = type === 'session' ? window.sessionStorage : window.localStorage;
      store.removeItem(key);
    } catch {
      // Ignore storage quota/privacy errors
    }
  }

  public matchMedia(query: string): MediaQueryList | null {
    const win = this.window;
    if (!win || typeof win.matchMedia !== 'function') {
      return null;
    }
    return win.matchMedia(query);
  }

  public prefersReducedMotion(): boolean {
    return this.matchMedia('(prefers-reduced-motion: reduce)')?.matches ?? false;
  }

  public observeResize(target: Element, callback: (entry: ResizeObserverEntry) => void): () => void {
    if (!this.isBrowser || typeof ResizeObserver === 'undefined') {
      return () => {};
    }
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        callback(entry);
      }
    });
    observer.observe(target);
    return () => observer.disconnect();
  }
}

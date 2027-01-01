import { Injectable, OnDestroy, inject } from '@angular/core';
import { GpPlatformService } from './platform.service';

export type GpLivePoliteness = 'polite' | 'assertive';

/**
 * Centralized screen-reader live region announcer shared across gp-ui, gp-grid, and gp-rules.
 */
@Injectable({
  providedIn: 'root'
})
export class GpLiveAnnouncerService implements OnDestroy {
  private platform = inject(GpPlatformService);
  private liveElement: HTMLElement | null = null;
  private announceTimer: ReturnType<typeof setTimeout> | null = null;
  private clearTimer: ReturnType<typeof setTimeout> | null = null;

  public announce(message: string, politeness: GpLivePoliteness = 'polite', durationMs = 1500): void {
    if (!this.platform.isBrowser || !message || !this.platform.document?.body) {
      return;
    }

    const el = this.ensureLiveElement();
    el.setAttribute('aria-live', politeness);
    el.textContent = '';

    if (this.announceTimer) {
      clearTimeout(this.announceTimer);
      this.announceTimer = null;
    }
    if (this.clearTimer) {
      clearTimeout(this.clearTimer);
      this.clearTimer = null;
    }

    this.announceTimer = setTimeout(() => {
      if (this.liveElement) {
        this.liveElement.textContent = message;
      }
      this.announceTimer = null;
    }, 50);

    if (durationMs > 0) {
      this.clearTimer = setTimeout(() => {
        if (this.liveElement) {
          this.liveElement.textContent = '';
        }
        this.clearTimer = null;
      }, durationMs + 50);
    }
  }

  public clear(): void {
    if (this.announceTimer) {
      clearTimeout(this.announceTimer);
      this.announceTimer = null;
    }
    if (this.clearTimer) {
      clearTimeout(this.clearTimer);
      this.clearTimer = null;
    }
    if (this.liveElement) {
      this.liveElement.textContent = '';
    }
  }

  public ngOnDestroy(): void {
    this.clear();
    if (this.liveElement?.parentNode) {
      this.liveElement.parentNode.removeChild(this.liveElement);
    }
    this.liveElement = null;
  }

  private ensureLiveElement(): HTMLElement {
    const doc = this.platform.document;
    if (this.liveElement && doc.body.contains(this.liveElement)) {
      return this.liveElement;
    }

    const el = doc.createElement('div');
    el.className = 'gp-live-announcer-region';
    el.setAttribute('aria-atomic', 'true');
    el.setAttribute('aria-live', 'polite');
    el.style.position = 'fixed';
    el.style.width = '1px';
    el.style.height = '1px';
    el.style.padding = '0';
    el.style.margin = '-1px';
    el.style.overflow = 'hidden';
    el.style.clip = 'rect(0, 0, 0, 0)';
    el.style.whiteSpace = 'nowrap';
    el.style.border = '0';
    doc.body.appendChild(el);
    this.liveElement = el;
    return el;
  }
}

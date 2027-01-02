import {
  Directive,
  ElementRef,
  input,
  OnInit,
  OnDestroy,
  AfterViewInit,
  inject,
  effect
} from '@angular/core';
import { GpAppendToTarget, GpOverlayPlacement } from './append-to.interface';
import { GpPlatformService } from '../services/platform.service';
import { GpConfig } from '../config/gp-config.service';

@Directive({
  selector: '[gpAppendTo]',
})
export class GpAppendToDirective implements OnInit, AfterViewInit, OnDestroy {
  private el = inject(ElementRef);
  private platform = inject(GpPlatformService);
  private config = inject(GpConfig, { optional: true });
  private get document(): Document {
    return this.platform.document;
  }

  /** Target container where this overlay should be appended */
  public gpAppendTo = input<GpAppendToTarget>('body');

  /** Reference to the trigger/connected anchor element for calculating positioning */
  public gpConnectedTo = input<ElementRef | HTMLElement | undefined>(undefined);

  /** Optional override z-index */
  public gpOverlayZIndex = input<number | undefined>(undefined);

  /** Placement direction relative to trigger */
  public gpOverlayPlacement = input<GpOverlayPlacement>('bottom');

  /** Whether the overlay width should match the trigger width */
  public gpOverlayMatchWidth = input<boolean>(false);

  /** Optional explicit CSS width for the overlay (e.g. '28rem', '420px', 'auto') */
  public gpOverlayWidth = input<string | undefined>(undefined);

  /** Optional minimum CSS width for the overlay (e.g. '24rem', '320px') */
  public gpOverlayMinWidth = input<string | undefined>(undefined);

  /** Optional maximum CSS width for the overlay (e.g. '36rem', '90vw') */
  public gpOverlayMaxWidth = input<string | undefined>(undefined);

  /** Offset distance from trigger in pixels */
  public gpOverlayOffset = input<number>(4);

  private targetContainer: HTMLElement | null = null;
  private isAppended = false;
  private appliedScopeAttrs: string[] = [];
  private scrollListener: (() => void) | null = null;
  private resizeListener: (() => void) | null = null;
  private rafId: number | null = null;

  constructor() {
    effect(() => {
      const z = this.gpOverlayZIndex();
      if (z !== undefined && this.el.nativeElement) {
        this.el.nativeElement.style.zIndex = String(z);
      }
    });
  }

  public ngOnInit(): void {}

  public ngAfterViewInit(): void {
    this.mountOverlay();
  }

  public ngOnDestroy(): void {
    this.unmountOverlay();
  }

  private resolveTarget(): HTMLElement | null {
    const raw = this.gpAppendTo();
    const target = raw === undefined ? (this.config?.overlayAppendTo() ?? 'body') : raw;
    if (target === 'self') {
      return null;
    }
    if (target === 'body' || !target) {
      return this.document.body;
    }
    if (typeof target === 'string') {
      return (this.document.querySelector(target) as HTMLElement | null) || this.document.body;
    }
    if (target instanceof ElementRef) {
      return target.nativeElement as HTMLElement;
    }
    if (target instanceof HTMLElement) {
      return target;
    }
    return this.document.body;
  }

  private applySelfStyles(elem: HTMLElement): void {
    const width = this.gpOverlayWidth();
    const minWidth = this.gpOverlayMinWidth();
    const maxWidth = this.gpOverlayMaxWidth();
    const placement = this.gpOverlayPlacement();

    if (width) {
      elem.style.width = width;
    } else if (this.gpOverlayMatchWidth()) {
      elem.style.width = '100%';
    }
    if (minWidth) {
      elem.style.minWidth = minWidth;
    }
    if (maxWidth) {
      elem.style.maxWidth = maxWidth;
    }
    if (placement === 'bottom-end' || placement === 'top-end') {
      elem.style.left = 'auto';
      elem.style.right = '0';
    } else if (placement === 'bottom-start' || placement === 'top-start' || placement === 'bottom' || placement === 'top') {
      elem.style.left = '0';
      elem.style.right = 'auto';
    }
    if (placement === 'top' || placement === 'top-start' || placement === 'top-end') {
      elem.style.top = 'auto';
      elem.style.bottom = `calc(100% + ${this.gpOverlayOffset()}px)`;
    }
  }

  private mountOverlay(): void {
    if (!this.platform.isBrowser) {
      return;
    }
    const target = this.resolveTarget();
    const elem = this.el.nativeElement as HTMLElement;

    if (!elem) {
      return;
    }

    if (!target) {
      this.applySelfStyles(elem);
      return;
    }

    this.propagateThemeScope(elem);
    this.targetContainer = target;
    target.appendChild(elem);
    this.isAppended = true;

    if (this.gpConnectedTo()) {
      // Use fixed positioning when portaled to document.body so overlays remain anchored
      // even when the trigger lives inside a position:fixed header, sidebar, or dialog.
      elem.style.position = target === this.document.body ? 'fixed' : 'absolute';
      elem.style.margin = '0';
      elem.style.boxSizing = 'border-box';

      this.reposition();
      const win = this.platform.window;
      if (win && typeof win.requestAnimationFrame === 'function') {
        this.rafId = win.requestAnimationFrame(() => {
          this.reposition();
        });
      }

      // Bind window listeners for positioning sync
      this.scrollListener = () => this.reposition();
      this.resizeListener = () => this.reposition();

      win?.addEventListener('scroll', this.scrollListener, true);
      win?.addEventListener('resize', this.resizeListener);
    }
  }

  public reposition(): void {
    if (!this.isAppended || !this.el.nativeElement) {
      return;
    }

    const overlay = this.el.nativeElement as HTMLElement;
    const triggerRaw = this.gpConnectedTo();
    if (!triggerRaw) {
      return;
    }

    const trigger = triggerRaw instanceof ElementRef ? triggerRaw.nativeElement : triggerRaw;
    if (!trigger || !(trigger instanceof HTMLElement)) {
      return;
    }

    const win = this.document.defaultView;
    if (!win) {
      return;
    }
    const docEl = this.document.documentElement;

    const triggerRect = trigger.getBoundingClientRect();
    const isFixed = this.targetContainer === this.document.body;
    const scrollY = isFixed ? 0 : win.pageYOffset || docEl.scrollTop;
    const scrollX = isFixed ? 0 : win.pageXOffset || docEl.scrollLeft;

    let targetOffsetX = 0;
    let targetOffsetY = 0;

    if (!isFixed && this.targetContainer) {
      const targetRect = this.targetContainer.getBoundingClientRect();
      targetOffsetX = targetRect.left + (win.pageXOffset || docEl.scrollLeft);
      targetOffsetY = targetRect.top + (win.pageYOffset || docEl.scrollTop);
    }

    const offset = this.gpOverlayOffset();
    const placement = this.gpOverlayPlacement();
    const viewportWidth = win.innerWidth || docEl.clientWidth;
    const viewportHeight = win.innerHeight || docEl.clientHeight;

    const maxAllowedWidth = Math.max(160, viewportWidth - 24);
    const triggerWidthPx = Math.round(triggerRect.width);
    const explicitWidth = this.gpOverlayWidth();
    const explicitMinWidth = this.gpOverlayMinWidth();
    const explicitMaxWidth = this.gpOverlayMaxWidth();

    if (explicitWidth) {
      overlay.style.width = explicitWidth;
      overlay.style.minWidth = explicitMinWidth || '0px';
      overlay.style.maxWidth = explicitMaxWidth
        ? `min(${Math.floor(maxAllowedWidth)}px, ${explicitMaxWidth})`
        : `${Math.floor(maxAllowedWidth)}px`;
    } else if (this.gpOverlayMatchWidth()) {
      overlay.style.width = `${triggerWidthPx}px`;
      overlay.style.minWidth = `${triggerWidthPx}px`;
      overlay.style.maxWidth = explicitMaxWidth
        ? `min(${Math.floor(maxAllowedWidth)}px, ${explicitMaxWidth})`
        : `${Math.floor(maxAllowedWidth)}px`;
    } else {
      overlay.style.width = 'max-content';
      if (explicitMinWidth && triggerWidthPx > 0) {
        overlay.style.minWidth = `max(${triggerWidthPx}px, ${explicitMinWidth})`;
      } else if (explicitMinWidth) {
        overlay.style.minWidth = explicitMinWidth;
      } else {
        overlay.style.minWidth = triggerWidthPx > 0 ? `${triggerWidthPx}px` : '0px';
      }
      overlay.style.maxWidth = explicitMaxWidth
        ? `min(${Math.floor(maxAllowedWidth)}px, ${explicitMaxWidth})`
        : `min(${Math.floor(maxAllowedWidth)}px, 36rem)`;
    }

    // Re-measure after width constraints are applied so alignment & clamping use true dimensions
    const overlayRect = overlay.getBoundingClientRect();
    const overlayWidth = overlayRect.width || (this.gpOverlayMatchWidth() ? triggerRect.width : 200);
    const overlayHeight = overlayRect.height || 100;

    const spaceBelow = viewportHeight - triggerRect.bottom - offset - 16;
    const spaceAbove = triggerRect.top - offset - 16;

    let isFlipped = false;
    let top = 0;
    let left = 0;

    const isBottomPlacement =
      placement === 'bottom' || placement === 'bottom-start' || placement === 'bottom-end' || placement === 'auto';
    const isTopPlacement = placement === 'top' || placement === 'top-start' || placement === 'top-end';
    const alignEnd = placement === 'bottom-end' || placement === 'top-end';

    if (isBottomPlacement) {
      if (overlayHeight > spaceBelow && spaceAbove > spaceBelow) {
        isFlipped = true;
        top = triggerRect.top + scrollY - overlayHeight - offset - targetOffsetY;
      } else {
        top = triggerRect.bottom + scrollY + offset - targetOffsetY;
      }
      left = alignEnd
        ? triggerRect.right + scrollX - overlayWidth - targetOffsetX
        : triggerRect.left + scrollX - targetOffsetX;
    } else if (isTopPlacement) {
      if (overlayHeight > spaceAbove && spaceBelow > spaceAbove) {
        top = triggerRect.bottom + scrollY + offset - targetOffsetY;
      } else {
        isFlipped = true;
        top = triggerRect.top + scrollY - overlayHeight - offset - targetOffsetY;
      }
      left = alignEnd
        ? triggerRect.right + scrollX - overlayWidth - targetOffsetX
        : triggerRect.left + scrollX - targetOffsetX;
    } else if (placement === 'left') {
      top = triggerRect.top + scrollY - targetOffsetY;
      left = triggerRect.left + scrollX - overlayWidth - offset - targetOffsetX;
      if (left < scrollX + 12 && viewportWidth - triggerRect.right - offset > triggerRect.left - offset) {
        left = triggerRect.right + scrollX + offset - targetOffsetX;
      }
    } else if (placement === 'right') {
      top = triggerRect.top + scrollY - targetOffsetY;
      left = triggerRect.right + scrollX + offset - targetOffsetX;
      if (
        left + overlayWidth > scrollX + viewportWidth - 12 &&
        triggerRect.left - offset > viewportWidth - triggerRect.right - offset
      ) {
        left = triggerRect.left + scrollX - overlayWidth - offset - targetOffsetX;
      }
    }

    // Dynamic vertical constraint: ensure dropdowns are always visible on screen
    const availableHeight = Math.max(120, isFlipped ? spaceAbove : spaceBelow);
    if (overlayHeight > availableHeight || overlayRect.bottom > viewportHeight - 12) {
      overlay.style.maxHeight = `${Math.floor(availableHeight)}px`;
      overlay.style.overflowY = 'auto';
      if (isFlipped) {
        const constrainedHeight = Math.min(overlayHeight, availableHeight);
        top = triggerRect.top + scrollY - constrainedHeight - offset - targetOffsetY;
      }
    }

    // Dynamic horizontal boundary containment
    const minLeft = scrollX + 12 - targetOffsetX;
    const maxLeft = scrollX + viewportWidth - overlayWidth - 12 - targetOffsetX;
    if (left > maxLeft) {
      left = Math.max(minLeft, maxLeft);
    }
    if (left < minLeft) {
      left = minLeft;
    }

    overlay.style.top = `${Math.round(top)}px`;
    overlay.style.left = `${Math.round(left)}px`;
  }

  private unmountOverlay(): void {
    const win = this.platform.window;
    if (this.rafId !== null) {
      win?.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.scrollListener) {
      win?.removeEventListener('scroll', this.scrollListener, true);
      this.scrollListener = null;
    }
    if (this.resizeListener) {
      win?.removeEventListener('resize', this.resizeListener);
      this.resizeListener = null;
    }

    if (this.isAppended && this.el.nativeElement && this.el.nativeElement.parentNode) {
      for (const attr of this.appliedScopeAttrs) {
        (this.el.nativeElement as HTMLElement).removeAttribute(attr);
      }
      this.appliedScopeAttrs = [];
      this.el.nativeElement.parentNode.removeChild(this.el.nativeElement);
      this.isAppended = false;
    }
  }

  private propagateThemeScope(overlay: HTMLElement): void {
    const triggerRaw = this.gpConnectedTo();
    const trigger = triggerRaw instanceof ElementRef ? triggerRaw.nativeElement : triggerRaw;
    const anchor: HTMLElement | null = trigger instanceof HTMLElement ? trigger : overlay.parentElement;
    if (!anchor) {
      return;
    }

    const scopeAttrs = ['data-gp-theme', 'data-gp-mode', 'data-gp-density'] as const;
    for (const attr of scopeAttrs) {
      if (overlay.hasAttribute(attr)) {
        continue;
      }
      const scopedAncestor = anchor.closest(`[${attr}]`);
      if (scopedAncestor && scopedAncestor !== this.document.documentElement) {
        const val = scopedAncestor.getAttribute(attr);
        if (val) {
          overlay.setAttribute(attr, val);
          this.appliedScopeAttrs.push(attr);
        }
      }
    }
  }
}

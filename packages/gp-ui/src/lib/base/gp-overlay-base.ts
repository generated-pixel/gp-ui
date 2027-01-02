import { Directive, input, output, signal, effect, inject, ElementRef } from '@angular/core';
import { GpBase } from './gp-base';
import { ZIndexService } from '../overlay/z-index.service';
import { GpOverlayStackService } from '../overlay/overlay-stack.service';
import { GpAppendToTarget } from '../overlay/append-to.interface';
import { UniqueId } from '../utils/unique-id';

/**
 * Base class for all modal and floating overlay components (Dialog, Drawer, ConfirmDialog, Popover).
 * Provides two-way visibility syncing, z-index elevation layering, backdrop mask handling, and Escape key dismissal.
 */
@Directive({
  host: {
    '(document:keydown.escape)': 'onEscape($event)'
  }
})
export abstract class GpOverlayBase extends GpBase {
  protected zIndexService = inject(ZIndexService);
  protected overlayStack = inject(GpOverlayStackService, { optional: true });
  public hostElRef = inject(ElementRef);
  private readonly overlayStackId = UniqueId.generate('gp_overlay_');

  /** Target DOM element where overlay should be appended ('body', 'self', selector or element). Defaults to global GpConfig.overlayAppendTo ('body'). */
  public appendTo = input<GpAppendToTarget>(undefined);

  /** Overlay header title text */
  public header = input<string>('');

  /** Whether the overlay dims and blocks the background */
  public modal = input<boolean>(true);

  /** Whether a close button is shown */
  public closable = input<boolean>(true);

  /** Whether pressing the Escape key dismisses the overlay */
  public closeOnEscape = input<boolean>(true);

  /** Whether clicking the backdrop mask closes the overlay */
  public dismissableMask = input<boolean>(false);

  /** Two-way bindable visibility input */
  public visibleInput = input<boolean | undefined>(undefined, { alias: 'visibleProp' });
  public visibleBinding = input<boolean | undefined>(undefined, { alias: 'visible' });

  // ==========================================
  // Common Overlay Event Outputs
  // ==========================================

  /** Emitted when visibility changes (for [(visible)] two-way binding) */
  public visibleChange = output<boolean>();

  /** Emitted when overlay opens and becomes visible */
  public onShow = output<void>();

  /** Emitted when overlay closes */
  public onHide = output<void>();

  // ==========================================
  // Internal State Signals
  // ==========================================

  public visible = signal<boolean>(false);
  public zIndex = signal<number>(1100);

  constructor() {
    super();
    effect(() => {
      const v = this.visibleInput() ?? this.visibleBinding();
      if (v !== undefined && v !== this.visible()) {
        if (v) {
          this.show();
        } else {
          this.close();
        }
      }
    });
  }

  onEscape(event?: Event): void {
    if (
      this.visible() &&
      this.closeOnEscape() &&
      this.closable() &&
      (!this.overlayStack || this.overlayStack.consumeEscape(this.overlayStackId, event))
    ) {
      this.close();
    }
  }

  /**
   * Opens the overlay, assigns an elevated z-index, and emits visibility events.
   */
  public show(): void {
    if (this.zIndexService) {
      this.zIndex.set(this.zIndexService.get(this.modal() ? 'modal' : 'overlay'));
    }
    this.visible.set(true);
    this.overlayStack?.push(this.overlayStackId, () => this.close());
    this.visibleChange.emit(true);
    this.onShow.emit();
  }

  /**
   * Closes the overlay and emits onHide.
   */
  public close(): void {
    if (!this.visible()) {
      return;
    }
    this.visible.set(false);
    this.overlayStack?.pop(this.overlayStackId);
    this.visibleChange.emit(false);
    this.onHide.emit();
  }

  public override onDestroy(): void {
    this.overlayStack?.pop(this.overlayStackId, false);
  }

  /**
   * Backdrop mask click handler.
   */
  public onMaskClick(event?: MouseEvent): void {
    if (this.dismissableMask() && this.closable()) {
      this.close();
    }
  }
}

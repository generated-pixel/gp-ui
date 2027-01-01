import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  inject,
  input,
  signal
} from '@angular/core';
import { GpA11yService } from '../../services/a11y.service';

/**
 * Spotlight reading mask that dims the viewport above and below a configurable
 * clear reading band around pointer or keyboard focus position.
 */
@Component({
  selector: 'gp-a11y-reading-mask',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '(window:pointermove)': 'onPointerMove($event)',
    '(document:focusin)': 'onFocusIn($event)'
  },
  template: `
    @if (a11y.preferences().readingMask) {
      <div
        class="gp-a11y-reading-mask__top"
        aria-hidden="true"
        [style.height.px]="topHeight()"
      ></div>
      <div
        class="gp-a11y-reading-mask__bottom"
        aria-hidden="true"
        [style.top.px]="bottomTop()"
      ></div>
    }
  `,
  styles: `
    @layer gp.components {
      .gp-a11y-reading-mask__top,
      .gp-a11y-reading-mask__bottom {
        position: fixed;
        left: 0;
        right: 0;
        background: rgba(0, 0, 0, 0.55);
        pointer-events: none;
        z-index: 99989;
      }

      .gp-a11y-reading-mask__top {
        top: 0;
        border-bottom: 2px solid var(--gp-color-primary, #4f46e5);
      }

      .gp-a11y-reading-mask__bottom {
        bottom: 0;
        border-top: 2px solid var(--gp-color-primary, #4f46e5);
      }
    }
  `
})
export class GpA11yReadingMask {
  protected readonly a11y = inject(GpA11yService);

  /** Height in pixels of the clear illuminated reading band. */
  public readonly bandHeight = input<number>(140);

  protected readonly centerY = signal<number>(260);

  protected topHeight(): number {
    return Math.max(0, this.centerY() - this.bandHeight() / 2);
  }

  protected bottomTop(): number {
    return Math.max(0, this.centerY() + this.bandHeight() / 2);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.a11y.preferences().readingMask) {
      this.centerY.set(event.clientY);
    }
  }

  protected onFocusIn(event: FocusEvent): void {
    if (!this.a11y.preferences().readingMask) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target && typeof target.getBoundingClientRect === 'function') {
      const rect = target.getBoundingClientRect();
      this.centerY.set(rect.top + rect.height / 2);
    }
  }
}

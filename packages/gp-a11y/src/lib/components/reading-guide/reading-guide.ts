import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  inject,
  signal
} from '@angular/core';
import { GpA11yService } from '../../services/a11y.service';

/**
 * Horizontal reading ruler that tracks pointer and keyboard focus position
 * when `GpA11yService.preferences().readingGuide` is enabled.
 */
@Component({
  selector: 'gp-a11y-reading-guide',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '(window:pointermove)': 'onPointerMove($event)',
    '(document:focusin)': 'onFocusIn($event)'
  },
  template: `
    @if (a11y.preferences().readingGuide) {
      <div
        class="gp-a11y-reading-guide"
        aria-hidden="true"
        [style.top.px]="y()"
      ></div>
    }
  `,
  styles: `
    @layer gp.components {
      .gp-a11y-reading-guide {
        position: fixed;
        left: 0;
        right: 0;
        height: 6px;
        background: var(--gp-color-primary, #4f46e5);
        border-top: 2px solid #ffffff;
        border-bottom: 2px solid #000000;
        pointer-events: none;
        z-index: 99990;
        transform: translateY(-50%);
        opacity: 0.9;
      }
    }
  `
})
export class GpA11yReadingGuide {
  protected readonly a11y = inject(GpA11yService);
  protected readonly y = signal<number>(200);

  protected onPointerMove(event: PointerEvent): void {
    if (this.a11y.preferences().readingGuide) {
      this.y.set(event.clientY);
    }
  }

  protected onFocusIn(event: FocusEvent): void {
    if (!this.a11y.preferences().readingGuide) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target && typeof target.getBoundingClientRect === 'function') {
      const rect = target.getBoundingClientRect();
      this.y.set(rect.bottom + 4);
    }
  }
}

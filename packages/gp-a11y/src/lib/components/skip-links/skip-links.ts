import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  inject,
  input
} from '@angular/core';
import { DOCUMENT } from '@angular/common';

export interface GpA11ySkipLink {
  label: string;
  targetId: string;
}

/**
 * Keyboard-first Skip Navigation Links bar. Visually hidden until focused via Tab,
 * allowing keyboard and screen-reader users to jump straight to main content or navigation.
 */
@Component({
  selector: 'gp-a11y-skip-links',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <nav class="gp-a11y-skip-links" aria-label="Skip links">
      @for (link of links(); track link.targetId) {
        <a
          class="gp-a11y-skip-links__item gp-a11y-ignore"
          [href]="'#' + link.targetId"
          (click)="jumpTo($event, link.targetId)"
        >
          {{ link.label }}
        </a>
      }
    </nav>
  `,
  styles: `
    @layer gp.components {
      .gp-a11y-skip-links {
        position: fixed;
        top: 0;
        left: 0;
        z-index: 100000;
        display: flex;
        gap: 0.5rem;
        padding: 0.5rem;
        pointer-events: none;
      }

      .gp-a11y-skip-links__item {
        position: absolute;
        left: -9999px;
        top: 0;
        padding: 0.6rem 1rem;
        background: var(--gp-color-primary, #4f46e5);
        color: var(--gp-color-primary-text, #ffffff) !important;
        font-weight: 600;
        font-size: 0.875rem;
        border-radius: var(--gp-radius-md, 6px);
        box-shadow: var(--gp-shadow-lg, 0 8px 24px rgba(0, 0, 0, 0.25));
        text-decoration: none;
        pointer-events: auto;

        &:focus,
        &:focus-visible {
          position: static;
          outline: 3px solid var(--gp-color-text, #000000);
          outline-offset: 2px;
        }
      }
    }
  `
})
export class GpA11ySkipLinks {
  private readonly doc = inject(DOCUMENT, { optional: true });

  public readonly links = input<GpA11ySkipLink[]>([
    { label: 'Skip to main content', targetId: 'main-content' },
    { label: 'Skip to navigation', targetId: 'main-nav' }
  ]);

  protected jumpTo(event: Event, targetId: string): void {
    const target = this.doc?.getElementById(targetId);
    if (!target) {
      return;
    }
    event.preventDefault();
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus({ preventScroll: false });
    target.scrollIntoView({ behavior: 'auto', block: 'start' });
  }
}

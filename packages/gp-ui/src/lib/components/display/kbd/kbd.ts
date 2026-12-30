import { Component, ChangeDetectionStrategy, ViewEncapsulation, input } from '@angular/core';
import { GpBase } from '../../../base/gp-base';

export type GpKbdSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'gp-kbd',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    @if (keys().length > 0) {
      <span class="gp-kbd-combo">
        @for (key of keys(); track $index; let last = $last) {
          <kbd class="gp-kbd-key">{{ key }}</kbd>
          @if (!last && separator()) {
            <span class="gp-kbd-sep" aria-hidden="true">{{ separator() }}</span>
          }
        }
      </span>
    } @else {
      <kbd class="gp-kbd-key"><ng-content /></kbd>
    }
  `,
  styleUrl: './kbd.scss',
  host: {
    class: 'gp-kbd',
    '[class.gp-kbd--sm]': 'size() === "sm"',
    '[class.gp-kbd--lg]': 'size() === "lg"'
  }
})
export class GpKbd extends GpBase {
  /** Optional list of keycaps to render as a shortcut combination (e.g. `['Ctrl', 'K']`). */
  public keys = input<string[]>([]);

  /** Separator rendered between multiple keycaps. Default: '+'. */
  public separator = input<string>('+');

  /** Size preset. */
  public size = input<GpKbdSize>('md');
}

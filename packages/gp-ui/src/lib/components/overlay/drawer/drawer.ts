import { Component, input, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { GpIcon } from '../../../icons/icon';
import { GpOverlayBase } from '../../../base/gp-overlay-base';
import { GpAppendToDirective } from '../../../overlay/append-to.directive';
import { GpFocusTrapDirective } from '../../../overlay/focus-trap.directive';
import { UniqueId } from '../../../utils/unique-id';

export type GpDrawerPosition = 'left' | 'right' | 'top' | 'bottom';

@Component({
  selector: 'gp-drawer',
  imports: [GpIcon, GpAppendToDirective, GpFocusTrapDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './drawer.html',
  styleUrl: './drawer.scss'
})
export class GpDrawer extends GpOverlayBase {
  public position = input<GpDrawerPosition>('left');
  public dismissable = input<boolean>(true);
  protected readonly headerId = UniqueId.generate('gp_drawer_header_');

  public override onMaskClick(): void {
    if (this.dismissable()) {
      this.close();
    }
  }
}

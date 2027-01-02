import {
  Component,
  computed,
  input,
  output,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  ElementRef,
  inject,
  signal
} from '@angular/core';

import { GpButton } from '../button/button';
import { GpTooltipDirective } from '../../../directives/tooltip.directive';
import { GpMenuItem } from '../split-button/split-button';
import { GpButtonBase, GpButtonSeverity, GpButtonVariant } from '../../../base/gp-button-base';
import { GpAppendToDirective } from '../../../overlay/append-to.directive';
import { GpAppendToTarget, GpOverlayPlacement } from '../../../overlay/append-to.interface';

export type GpSpeedDialDirection = 'up' | 'down' | 'left' | 'right';
export type GpSpeedDialType = 'linear' | 'circle' | 'semi-circle';

@Component({
  selector: 'gp-speed-dial',
  imports: [GpButton, GpTooltipDirective, GpAppendToDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './speed-dial.html',
  styleUrl: './speed-dial.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()'
  }
})
export class GpSpeedDial extends GpButtonBase {
  public model = input<GpMenuItem[]>([]);
  public direction = input<GpSpeedDialDirection>('up');
  /** Target DOM container for the action list ('self' by default, or 'body', CSS selector, or element). */
  public appendTo = input<GpAppendToTarget>('self');
  public showIcon = input<string>('plus');
  public hideIcon = input<string>('times');
  public buttonSeverity = input<GpButtonSeverity>('primary');
  public buttonVariant = input<GpButtonVariant>('filled');

  public onVisibleChange = output<boolean>();
  public onShow = output<void>();
  public onHide = output<void>();
  public onMenuItemClick = output<{ originalEvent: Event; item: GpMenuItem }>();

  public visible = signal<boolean>(false);

  protected overlayPlacement = computed<GpOverlayPlacement>(() => {
    switch (this.direction()) {
      case 'up':
        return 'top';
      case 'down':
        return 'bottom';
      case 'left':
        return 'left';
      case 'right':
        return 'right';
    }
  });

  protected speedDialClasses = computed(() =>
    this.cx(
      'gp-speed-dial',
      `gp-speed-dial--${this.direction()}`,
      `gp-speed-dial-direction-${this.direction()}`,
      this.visible() && 'gp-speed-dial--open'
    )
  );

  public el = inject(ElementRef);


  onDocumentClick(event: MouseEvent): void {
    if (this.visible() && !this.el.nativeElement.contains(event.target)) {
      this.hide();
    }
  }

  onEscape(): void {
    if (this.visible()) {
      this.hide();
    }
  }

  public toggle(): void {
    if (this.disabled()) {
      return;
    }
    const next = !this.visible();
    this.visible.set(next);
    this.onVisibleChange.emit(next);
    if (next) {
      this.onShow.emit();
    } else {
      this.onHide.emit();
    }
  }

  public hide(): void {
    if (this.visible()) {
      this.visible.set(false);
      this.onVisibleChange.emit(false);
      this.onHide.emit();
    }
  }

  public show(): void {
    if (!this.visible()) {
      this.visible.set(true);
      this.onVisibleChange.emit(true);
      this.onShow.emit();
    }
  }

  public onTriggerClick(event: MouseEvent): void {
    if (this.disabled()) {
      return;
    }
    this.onClickEvent.emit(event);
    this.toggle();
  }

  public onItemClick(item: GpMenuItem, event: MouseEvent): void {
    if (item.disabled) {
      return;
    }
    if (item.command) {
      item.command({ originalEvent: event, item });
    }
    this.onMenuItemClick.emit({ originalEvent: event, item });
    this.hide();
  }
}

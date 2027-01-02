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

import { RouterModule } from '@angular/router';
import { GpButton } from '../button/button';
import { GpIcon } from '../../../icons/icon';
import { GpAppendToDirective } from '../../../overlay/append-to.directive';
import { GpAppendToTarget } from '../../../overlay/append-to.interface';
import { GpButtonBase, GpButtonSeverity, GpButtonSize, GpButtonVariant } from '../../../base/gp-button-base';

export interface GpMenuItem {
  label?: string;
  icon?: string;
  command?: (event?: any) => void;
  url?: string;
  routerLink?: any;
  disabled?: boolean;
  separator?: boolean;
  badge?: string;
  items?: GpMenuItem[];
  target?: string;
  title?: string;
  expanded?: boolean;
}

@Component({
  selector: 'gp-split-button',
  imports: [RouterModule, GpButton, GpIcon, GpAppendToDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './split-button.html',
  styleUrl: './split-button.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()'
  }
})
export class GpSplitButton extends GpButtonBase {
  /** Target DOM container for the dropdown menu ('body', 'self', CSS selector, or element). Defaults to global GpConfig.overlayAppendTo ('body'). */
  public appendTo = input<GpAppendToTarget>(undefined);
  public model = input<GpMenuItem[]>([]);
  public dropdownIcon = input<string>('chevron-down');

  public onDropdownClick = output<MouseEvent>();
  public onOpen = output<void>();
  public onClose = output<void>();
  public onMenuItemClick = output<{ originalEvent: Event; item: GpMenuItem }>();

  public overlayVisible = signal<boolean>(false);

  protected splitButtonClasses = computed(() =>
    this.cx(
      'gp-split-button',
      this.overlayVisible() && 'gp-split-button--expanded gp-split-button-expanded',
      this.fluid() && 'gp-split-button--fluid gp-split-button-fluid',
      this.rounded() && 'gp-split-button--rounded gp-split-button-rounded'
    )
  );

  public el = inject(ElementRef);


  onDocumentClick(event: MouseEvent): void {
    if (this.overlayVisible() && !this.el.nativeElement.contains(event.target)) {
      this.close();
    }
  }

  onEscape(): void {
    if (this.overlayVisible()) {
      this.close();
    }
  }

  public onDefaultClick(event: MouseEvent): void {
    if (this.disabled() || this.loading()) {
      return;
    }
    this.onClickEvent.emit(event);
  }

  public toggleOverlay(event: MouseEvent): void {
    if (this.disabled() || this.loading()) {
      return;
    }
    event.stopPropagation();
    const next = !this.overlayVisible();
    this.overlayVisible.set(next);
    this.onDropdownClick.emit(event);

    if (next) {
      this.onOpen.emit();
    } else {
      this.onClose.emit();
    }
  }

  public open(): void {
    if (!this.overlayVisible() && !this.disabled()) {
      this.overlayVisible.set(true);
      this.onOpen.emit();
    }
  }

  public close(): void {
    if (this.overlayVisible()) {
      this.overlayVisible.set(false);
      this.onClose.emit();
    }
  }

  public onItemClick(item: GpMenuItem, event: MouseEvent): void {
    if (item.disabled) {
      return;
    }
    if (item.command) {
      item.command({ originalEvent: event, item });
    }
    this.onMenuItemClick.emit({ originalEvent: event, item });
    this.close();
  }
}

import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';

import { RouterModule } from '@angular/router';
import { GpIcon } from '../../../icons/icon';
import { GpMenuItem } from '../../button/split-button/split-button';
import { GpMenuBase } from '../../../base/gp-menu-base';

export interface GpMenubarItem extends GpMenuItem {
  items?: GpMenubarItem[];
  active?: boolean;
}

@Component({
  selector: 'gp-menubar',
  imports: [RouterModule, GpIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './menubar.html',
  styleUrl: './menubar.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()'
  }
})
export class GpMenubar extends GpMenuBase<GpMenubarItem> {
  public activeSubItem = signal<GpMenubarItem | null>(null);

  override onDocumentClick(event: MouseEvent): void {
    if (this.menuHostEl?.nativeElement && !this.menuHostEl.nativeElement.contains(event.target)) {
      this.close();
    }
  }

  override onEscape(): void {
    this.close();
  }

  public onItemMouseEnter(item: GpMenubarItem): void {
    if (this.activeItem() !== null || (item.items && item.items.length > 0)) {
      this.activeItem.set(item);
      this.activeSubItem.set(null);
    }
  }

  public onSubItemMouseEnter(subItem: GpMenubarItem): void {
    if (subItem.items && subItem.items.length > 0) {
      this.activeSubItem.set(subItem);
    } else {
      this.activeSubItem.set(null);
    }
  }

  public onRootItemClick(item: GpMenubarItem, event: Event): void {
    if (item.disabled) {
      return;
    }
    if (item.items && item.items.length > 0) {
      event.preventDefault();
      event.stopPropagation();
      this.activeItem.set(item);
      this.activeSubItem.set(null);
    } else {
      this.onItemClick(item, event);
    }
  }

  public onItemClick(item: GpMenuItem, event: Event): void {
    this.handleMenuItemClick(item as GpMenubarItem, event as MouseEvent);
    this.close();
  }

  public close(): void {
    this.activeItem.set(null);
    this.activeSubItem.set(null);
  }
}

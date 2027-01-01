import { GpBase } from '../../../base/gp-base';
import { Component, input, ChangeDetectionStrategy, ViewEncapsulation, signal, inject, ElementRef, viewChild } from '@angular/core';

import { GpIcon } from '../../../icons/icon';
import { ZIndexService } from '../../../overlay/z-index.service';
import { GpFocusTrapDirective } from '../../../overlay/focus-trap.directive';

@Component({
  selector: 'gp-image',
  imports: [GpIcon, GpFocusTrapDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './image.html',
  styleUrl: './image.scss',
  host: {
    '(document:keydown.escape)': 'onEscape($event)'
  }
})
export class GpImage extends GpBase {
  private zIndexService = inject(ZIndexService);
  private previewTriggerRef = viewChild<ElementRef<HTMLElement>>('previewTrigger');

  public src = input<string>('');
  public alt = input<string>('');
  public width = input<string>('');
  public height = input<string>('');
  public preview = input<boolean>(false);
  public previewSrc = input<string>('');

  protected previewVisible = signal<boolean>(false);
  protected scale = signal<number>(1);
  protected rotate = signal<number>(0);
  protected zIndex = signal<number>(1300);

  public showPreview(): void {
    this.zIndex.set(this.zIndexService.get('modal'));
    this.scale.set(1);
    this.rotate.set(0);
    this.previewVisible.set(true);
  }

  public hidePreview(): void {
    if (!this.previewVisible()) {
      return;
    }
    this.previewVisible.set(false);
    this.previewTriggerRef()?.nativeElement?.focus();
  }

  protected onEscape(event: Event): void {
    if (this.previewVisible()) {
      event.preventDefault();
      this.hidePreview();
    }
  }

  public zoomIn(): void {
    this.scale.update((s) => Math.min(3, s + 0.25));
  }

  public zoomOut(): void {
    this.scale.update((s) => Math.max(0.5, s - 0.25));
  }

  public rotateRight(): void {
    this.rotate.update((r) => (r + 90) % 360);
  }
}

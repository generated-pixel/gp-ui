import { GpBase } from '../../../base/gp-base';
import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  signal,
  ElementRef,
  inject
} from '@angular/core';
import { GpAppendToDirective } from '../../../overlay/append-to.directive';
import { GpAppendToTarget } from '../../../overlay/append-to.interface';
import { GpOverlayStackService } from '../../../overlay/overlay-stack.service';
import { ZIndexService } from '../../../overlay/z-index.service';
import { GpPlatformService } from '../../../services/platform.service';

@Component({
  selector: 'gp-popover',
  imports: [GpAppendToDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './popover.html',
  styleUrl: './popover.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape($event)'
  }
})
export class GpPopover extends GpBase {
  public appendTo = input<GpAppendToTarget>('body');
  public onShow = output<void>();
  public onHide = output<void>();

  protected visible = signal<boolean>(false);
  protected top = signal<number>(0);
  protected left = signal<number>(0);
  protected zIndex = signal<number>(1060);

  private el = inject(ElementRef);
  private overlayStack = inject(GpOverlayStackService);
  private zIndexService = inject(ZIndexService);
  private platform = inject(GpPlatformService);

  onDocumentClick(event: MouseEvent): void {
    if (!this.el.nativeElement.contains(event.target)) {
      this.hide();
    }
  }

  onEscape(event?: Event): void {
    if (this.visible() && this.overlayStack.consumeEscape(this.id(), event)) {
      this.hide();
    }
  }

  public toggle(event: MouseEvent, target?: HTMLElement): void {
    event.stopPropagation();
    if (this.visible()) {
      this.hide();
    } else {
      this.show(event, target);
    }
  }

  public show(event: MouseEvent, target?: HTMLElement): void {
    const targetEl = target || (event.currentTarget as HTMLElement);
    const win = this.platform.window;
    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
      this.top.set(rect.bottom + (win?.scrollY ?? 0) + 6);
      this.left.set(rect.left + (win?.scrollX ?? 0));
    }
    this.zIndex.set(this.zIndexService.get('overlay'));
    this.overlayStack.push(this.id(), () => this.hide(), targetEl);
    this.visible.set(true);
    this.onShow.emit();
  }

  public hide(): void {
    if (this.visible()) {
      this.visible.set(false);
      this.overlayStack.pop(this.id());
      this.onHide.emit();
    }
  }

  public override onDestroy(): void {
    this.overlayStack.pop(this.id(), false);
  }
}

import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  signal,
  Type,
  viewChild,
  ViewContainerRef,
  Injector,
  inject
} from '@angular/core';
import { GpBase } from '../../../base/gp-base';
import { GpIcon } from '../../../icons/icon';
import { GpFocusTrapDirective } from '../../../overlay/focus-trap.directive';
import { GpOverlayStackService } from '../../../overlay/overlay-stack.service';
import { ZIndexService } from '../../../overlay/z-index.service';
import {
  GpDialogRef,
  GpDynamicDialogConfig,
  GP_DIALOG_CONFIG,
  GP_DIALOG_DATA,
  GP_DIALOG_REF
} from '../../../services/dialog.interface';

@Component({
  selector: 'gp-dynamic-dialog',
  imports: [GpIcon, GpFocusTrapDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './dynamic-dialog.html',
  styleUrl: './dynamic-dialog.scss',
  host: {
    '(document:keydown.escape)': 'onEscape($event)'
  }
})
export class GpDynamicDialog extends GpBase {
  private overlayStack = inject(GpOverlayStackService);
  private zIndexService = inject(ZIndexService);

  public contentHost = viewChild('contentHost', { read: ViewContainerRef });

  public childComponentType!: Type<any>;
  public config!: GpDynamicDialogConfig;
  public dialogRef!: GpDialogRef;

  public maximized = signal<boolean>(false);
  public zIndex = signal<number>(1050);

  public override onInit(): void {
    this.zIndex.set(this.zIndexService.get('modal'));
    this.overlayStack.push(this.id(), () => this.close());
  }

  public override onDestroy(): void {
    this.overlayStack.pop(this.id());
  }

  public onEscape(event?: Event): void {
    if (this.config?.closable !== false && this.overlayStack.consumeEscape(this.id(), event)) {
      this.close();
    }
  }

  override onAfterViewInit(): void {
    const host = this.contentHost();
    if (this.childComponentType && host) {
      const customInjector = Injector.create({
        providers: [
          { provide: GP_DIALOG_CONFIG, useValue: this.config },
          { provide: GP_DIALOG_DATA, useValue: this.config.data },
          { provide: GP_DIALOG_REF, useValue: this.dialogRef }
        ],
        parent: host.injector
      });

      host.createComponent(this.childComponentType, {
        injector: customInjector
      });
    }
  }

  public close(): void {
    this.dialogRef.close();
  }

  public toggleMaximize(): void {
    this.maximized.update((m) => !m);
  }

  public onMaskClick(event: MouseEvent): void {
    if (this.config.dismissableMask !== false) {
      this.close();
    }
  }
}

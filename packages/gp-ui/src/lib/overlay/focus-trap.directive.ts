import { Directive, ElementRef, input, inject, booleanAttribute } from '@angular/core';
import { DomHandler } from '../utils/dom-handler';
import { GpPlatformService } from '../services/platform.service';

@Directive({
  selector: '[gpFocusTrap]',
  host: {
    '(keydown)': 'onKeyDown($event)'
  }
})
export class GpFocusTrapDirective {
  private el = inject(ElementRef);
  private platform = inject(GpPlatformService);

  public gpFocusTrap = input<boolean, unknown>(true, { transform: booleanAttribute });

  onKeyDown(event: KeyboardEvent): void {
    if (!this.platform.isBrowser || !this.gpFocusTrap() || event.key !== 'Tab') {
      return;
    }

    const focusables = DomHandler.getFocusableElements(this.el.nativeElement);
    if (focusables.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const activeEl = this.platform.document.activeElement;

    if (event.shiftKey) {
      if (activeEl === first || !this.el.nativeElement.contains(activeEl)) {
        last.focus();
        event.preventDefault();
      }
    } else {
      if (activeEl === last || !this.el.nativeElement.contains(activeEl)) {
        first.focus();
        event.preventDefault();
      }
    }
  }
}

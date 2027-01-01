import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  forwardRef,
  computed,
  signal,
  contentChild,
  TemplateRef
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { GpIcon } from '../../../icons/icon';
import { ObjectUtils } from '../../../utils/object-utils';
import { UniqueId } from '../../../utils/unique-id';
import { GpSelectBase, GpSelectItem } from '../../../base/gp-select-base';
import { GpAppendToDirective } from '../../../overlay/append-to.directive';

export { GpSelectItem };

@Component({
  selector: 'gp-select',
  imports: [NgTemplateOutlet, FormsModule, GpIcon, GpAppendToDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => GpSelect),
      multi: true
    }
  ],
  templateUrl: './select.html',
  styleUrl: './select.scss'
})
export class GpSelect extends GpSelectBase<any> implements ControlValueAccessor {
  public itemTemplate = contentChild<TemplateRef<any>>('item');
  protected activeIndex = signal<number>(-1);

  constructor() {
    super();
    this.defaultInputId.set(UniqueId.generate('gp_select_'));
  }

  public selectedItem = computed<GpSelectItem | undefined>(() => {
    const val = this.internalValue();
    if (val === null || val === undefined) {
      return undefined;
    }
    return this.normalizedOptions().find((opt) => ObjectUtils.equals(opt.value, val));
  });

  public isSelected(opt: GpSelectItem): boolean {
    return ObjectUtils.equals(this.internalValue(), opt.value);
  }

  public override writeValue(value: any): void {
    this.internalValue.set(value);
  }

  public selectItem(opt: GpSelectItem, event: Event): void {
    if (opt.disabled) {
      return;
    }
    this.updateValue(opt.value);
    this.handleControlBlur();
    this.onChange.emit({ value: opt.value, originalEvent: event });
    this.hideOverlay();
  }

  public clear(event: MouseEvent): void {
    this.clearSelection(event);
  }

  public onKeyDown(event: KeyboardEvent): void {
    if (this.isEffectivelyDisabled()) {
      return;
    }
    const opts = this.filteredOptions();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!this.overlayVisible()) {
        this.showOverlay();
        this.activeIndex.set(opts.length > 0 ? 0 : -1);
      } else if (opts.length > 0) {
        this.activeIndex.set((this.activeIndex() + 1) % opts.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.overlayVisible()) {
        this.showOverlay();
        this.activeIndex.set(opts.length - 1);
      } else if (opts.length > 0) {
        this.activeIndex.set((this.activeIndex() - 1 + opts.length) % opts.length);
      }
    } else if (event.key === 'Home' && this.overlayVisible() && opts.length > 0) {
      event.preventDefault();
      this.activeIndex.set(0);
    } else if (event.key === 'End' && this.overlayVisible() && opts.length > 0) {
      event.preventDefault();
      this.activeIndex.set(opts.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (this.overlayVisible() && this.activeIndex() >= 0 && this.activeIndex() < opts.length) {
        this.selectItem(opts[this.activeIndex()], event);
      } else {
        this.toggleOverlay();
      }
    } else if (event.key === 'Escape') {
      if (this.overlayVisible()) {
        event.preventDefault();
        this.hideOverlay();
        this.activeIndex.set(-1);
      }
    }
  }
}

import { GpEditableBase } from '../../../base/gp-editable-base';
import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  forwardRef,
  signal,
  computed,
  ElementRef, inject
} from '@angular/core';

import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { GpIcon } from '../../../icons/icon';
import { UniqueId } from '../../../utils/unique-id';
import { GpAppendToDirective } from '../../../overlay/append-to.directive';
import { GpAppendToTarget } from '../../../overlay/append-to.interface';

export interface GpCascadeSelectItem {
  name: string;
  code?: string;
  items?: GpCascadeSelectItem[];
  [key: string]: any;
}

@Component({
  selector: 'gp-cascade-select',
  imports: [GpIcon, GpAppendToDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => GpCascadeSelect),
      multi: true
    }
  ],
  templateUrl: './cascade-select.html',
  styleUrl: './cascade-select.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape($event)'
  }
})
export class GpCascadeSelect extends GpEditableBase implements ControlValueAccessor {
  public listboxId = computed<string>(() => this.inputId() + '_tree');
  public appendTo = input<GpAppendToTarget>('body');
  public options = input<any[]>([]);
  public optionLabel = input<string>('name');
  public optionValue = input<string>('code');
  public optionGroupChildren = input<string>('items');

  public onChange = output<{ value: any }>();

  protected overlayVisible = signal<boolean>(false);
  protected activeItemLevel1 = signal<any>(null);
  protected activeItemLevel2 = signal<any>(null);

  public hostElRef = inject(ElementRef);

  constructor() {
    super();
    this.defaultInputId.set(UniqueId.generate('gp_cascadeselect_'));
  }

  onDocumentClick(event: MouseEvent): void {
    if (!this.hostElRef.nativeElement.contains(event.target)) {
      this.overlayVisible.set(false);
    }
  }

  protected selectedLabel = computed(() => {
    const val = this.internalValue();
    if (!val) {
      return '';
    }
    const labelKey = this.optionLabel();
    return typeof val === 'object' ? val[labelKey] : String(val);
  });

  public override writeValue(value: any): void {
    this.internalValue.set(value);
  }

  public toggleOverlay(): void {
    if (this.isEffectivelyDisabled() || this.readonly()) {
      return;
    }
    this.overlayVisible.update((v) => !v);
  }

  public onLevel1Hover(item: any): void {
    this.activeItemLevel1.set(item);
    this.activeItemLevel2.set(null);
  }

  public onLevel2Hover(item: any): void {
    this.activeItemLevel2.set(item);
  }

  public onItemClick(item: any, level: number): void {
    const childrenKey = this.optionGroupChildren();
    const children = item[childrenKey];
    if (children && children.length > 0) {
      if (level === 1) {
        this.onLevel1Hover(item);
      } else if (level === 2) {
        this.onLevel2Hover(item);
      }
      return;
    }
    const valKey = this.optionValue();
    const val = valKey ? item[valKey] || item : item;
    this.updateValue(val);
    this.handleControlBlur();
    this.onChange.emit({ value: val });
    this.overlayVisible.set(false);
  }

  public onKeyDown(event: KeyboardEvent): void {
    if (this.isEffectivelyDisabled() || this.readonly()) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (!this.overlayVisible()) {
        this.overlayVisible.set(true);
      }
    } else if (event.key === 'Escape') {
      this.overlayVisible.set(false);
    }
  }

  protected onEscape(event: Event): void {
    if (this.overlayVisible()) {
      event.preventDefault();
      this.overlayVisible.set(false);
    }
  }
}

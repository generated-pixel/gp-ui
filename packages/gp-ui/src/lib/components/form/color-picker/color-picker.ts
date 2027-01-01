import { GpEditableBase } from '../../../base/gp-editable-base';
import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  forwardRef,
  signal,
  ElementRef, inject
} from '@angular/core';

import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { GpAppendToDirective } from '../../../overlay/append-to.directive';
import { GpAppendToTarget } from '../../../overlay/append-to.interface';
import { UniqueId } from '../../../utils/unique-id';

@Component({
  selector: 'gp-color-picker',
  imports: [GpAppendToDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => GpColorPicker),
      multi: true
    }
  ],
  templateUrl: './color-picker.html',
  styleUrl: './color-picker.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape($event)'
  }
})
export class GpColorPicker extends GpEditableBase implements ControlValueAccessor {
  public appendTo = input<GpAppendToTarget>('body');
  public presetColors = input<string[]>([
    '#6366f1',
    '#4f46e5',
    '#3b82f6',
    '#0ea5e9',
    '#06b6d4',
    '#14b8a6',
    '#10b981',
    '#84cc16',
    '#eab308',
    '#f97316',
    '#ef4444',
    '#ec4899',
    '#a855f7',
    '#64748b',
    '#1e293b',
    '#ffffff',
    '#000000',
    '#f1f5f9'
  ]);

  public onChange = output<{ value: string }>();

  protected overlayVisible = signal<boolean>(false);

  public hostElementRef = inject(ElementRef);

  protected onEscape(event: Event): void {
    if (this.overlayVisible()) {
      event.preventDefault();
      this.overlayVisible.set(false);
    }
  }

  constructor() {
    super();
    this.defaultInputId.set(UniqueId.generate('gp_colorpicker_'));
  }

  onDocumentClick(event: MouseEvent): void {
    if (!this.hostElementRef.nativeElement.contains(event.target)) {
      this.overlayVisible.set(false);
    }
  }

  public override writeValue(value: any): void {
    const col = value || '#6366f1';
    this.internalValue.set(col);
  }

  public toggleOverlay(): void {
    if (this.isEffectivelyDisabled() || this.readonly()) {
      return;
    }
    this.overlayVisible.update((v) => !v);
  }

  public selectColor(color: string): void {
    this.updateValue(color);
    this.handleControlBlur();
    this.onChange.emit({ value: color });
    this.overlayVisible.set(false);
  }

  protected onNativeColorInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.updateValue(val);
    this.onChange.emit({ value: val });
  }
}

import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  input,
  model,
  output,
  signal,
  computed,
  forwardRef,
  viewChildren,
  ElementRef
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { GpBase } from '../../../base/gp-base';
import { GpIcon } from '../../../icons/icon';

export interface GpSegmentedOption<T = any> {
  label: string;
  value: T;
  icon?: string;
  disabled?: boolean;
  badge?: string;
}

export type GpSegmentedSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'gp-segmented-control',
  standalone: true,
  imports: [GpIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './segmented-control.html',
  styleUrl: './segmented-control.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => GpSegmentedControl),
      multi: true
    }
  ],
  host: {
    class: 'gp-segmented-control',
    '[class.gp-segmented-control--sm]': 'size() === "sm"',
    '[class.gp-segmented-control--lg]': 'size() === "lg"',
    '[class.gp-segmented-control--full]': 'fullWidth()',
    '[class.gp-segmented-control--disabled]': 'isDisabled()'
  }
})
export class GpSegmentedControl<T = any> extends GpBase implements ControlValueAccessor {
  /** Options rendered as interactive segments. */
  public options = input<GpSegmentedOption<T>[]>([]);

  /** Two-way bound selected option value. */
  public value = model<T | null>(null);

  /** Size preset. */
  public size = input<GpSegmentedSize>('md');

  /** Stretch segments evenly across full container width. */
  public fullWidth = input<boolean>(false);

  /** Emitted when a segment is explicitly selected by the user. */
  public segmentChange = output<T>();

  private formDisabled = signal<boolean>(false);
  private onChangeFn: (val: T | null) => void = () => {};
  private onTouchedFn: () => void = () => {};

  protected segmentButtons = viewChildren<ElementRef<HTMLButtonElement>>('segmentBtn');

  protected isDisabled = computed(() => this.disabled() || this.formDisabled());

  public writeValue(val: T | null): void {
    this.value.set(val);
  }

  public registerOnChange(fn: (val: T | null) => void): void {
    this.onChangeFn = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected selectOption(option: GpSegmentedOption<T>): void {
    if (this.isDisabled() || option.disabled) {
      return;
    }
    this.value.set(option.value);
    this.onChangeFn(option.value);
    this.onTouchedFn();
    this.segmentChange.emit(option.value);
  }

  protected onKeydown(index: number, event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }
    const opts = this.options();
    if (opts.length === 0) {
      return;
    }

    let nextIndex = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = this.findNextEnabledIndex(index, 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = this.findNextEnabledIndex(index, -1);
    } else if (event.key === 'Home') {
      nextIndex = opts.findIndex((o) => !o.disabled);
    } else if (event.key === 'End') {
      for (let i = opts.length - 1; i >= 0; i--) {
        if (!opts[i].disabled) {
          nextIndex = i;
          break;
        }
      }
    }

    if (nextIndex >= 0 && nextIndex !== index) {
      event.preventDefault();
      this.selectOption(opts[nextIndex]);
      this.segmentButtons()[nextIndex]?.nativeElement.focus();
    }
  }

  private findNextEnabledIndex(start: number, step: 1 | -1): number {
    const opts = this.options();
    for (let i = 1; i <= opts.length; i++) {
      const candidate = (start + step * i + opts.length) % opts.length;
      if (!opts[candidate].disabled) {
        return candidate;
      }
    }
    return start;
  }
}

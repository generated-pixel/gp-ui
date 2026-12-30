import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  input,
  model,
  output,
  signal,
  computed,
  effect,
  forwardRef,
  viewChildren,
  ElementRef
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { GpBase } from '../../../base/gp-base';

export type GpOtpSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'gp-otp-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './otp-input.html',
  styleUrl: './otp-input.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => GpOtpInput),
      multi: true
    }
  ],
  host: {
    class: 'gp-otp-input',
    '[class.gp-otp-input--sm]': 'size() === "sm"',
    '[class.gp-otp-input--lg]': 'size() === "lg"',
    '[class.gp-otp-input--invalid]': 'invalid()',
    '[class.gp-otp-input--disabled]': 'isDisabled()'
  }
})
export class GpOtpInput extends GpBase implements ControlValueAccessor {
  /** Number of OTP cells. Default: 6. */
  public length = input<number>(6);

  /** Two-way bound OTP string value. */
  public value = model<string>('');

  /** Mask entered characters as password dots. */
  public mask = input<boolean>(false);

  /** Restrict input to numeric digits (0-9). Default: true. */
  public integerOnly = input<boolean>(true);

  /** Control size preset. */
  public size = input<GpOtpSize>('md');

  /** Placeholder character shown in empty cells. */
  public placeholder = input<string>('');

  /** Visual invalid state. */
  public invalid = input<boolean>(false);

  /** Emitted whenever all `length` cells are filled. */
  public complete = output<string>();

  private formDisabled = signal<boolean>(false);
  private onChangeFn: (val: string) => void = () => {};
  private onTouchedFn: () => void = () => {};
  private internalCellValues = signal<string[]>([]);
  private lastEmittedValue: string | null = null;

  protected inputRefs = viewChildren<ElementRef<HTMLInputElement>>('otpCell');

  protected isDisabled = computed(() => this.disabled() || this.formDisabled());

  protected indices = computed(() => Array.from({ length: Math.max(1, this.length()) }, (_, i) => i));

  protected cells = computed(() => {
    const len = Math.max(1, this.length());
    const stored = this.internalCellValues();
    return Array.from({ length: len }, (_, i) => stored[i] ?? '');
  });

  constructor() {
    super();
    effect(() => {
      const len = Math.max(1, this.length());
      const externalVal = this.value() || '';
      if (externalVal === this.lastEmittedValue && this.internalCellValues().length === len) {
        return;
      }
      this.internalCellValues.set(Array.from({ length: len }, (_, i) => externalVal[i] ?? ''));
      this.lastEmittedValue = externalVal;
    });
  }

  public writeValue(val: string | null | undefined): void {
    const len = Math.max(1, this.length());
    const next = val ? String(val).slice(0, len) : '';
    this.internalCellValues.set(Array.from({ length: len }, (_, i) => next[i] ?? ''));
    this.lastEmittedValue = next;
    this.value.set(next);
  }

  public registerOnChange(fn: (val: string) => void): void {
    this.onChangeFn = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected onCellInput(index: number, event: Event): void {
    if (this.isDisabled()) {
      return;
    }
    const inputEl = event.target as HTMLInputElement;
    const char = inputEl.value.slice(-1);

    if (this.integerOnly() && char && !/^[0-9]$/.test(char)) {
      inputEl.value = this.cells()[index];
      return;
    }

    const chars = [...this.cells()];
    chars[index] = char;
    this.commitCells(chars);

    if (char && index < this.length() - 1) {
      this.focusCell(index + 1);
    }
  }

  protected onCellKeydown(index: number, event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }
    if (event.key === 'Backspace') {
      const chars = [...this.cells()];
      if (chars[index]) {
        chars[index] = '';
        this.commitCells(chars);
      } else if (index > 0) {
        chars[index - 1] = '';
        this.commitCells(chars);
        this.focusCell(index - 1);
      }
      event.preventDefault();
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      this.focusCell(index - 1);
    } else if (event.key === 'ArrowRight' && index < this.length() - 1) {
      event.preventDefault();
      this.focusCell(index + 1);
    }
  }

  protected onCellPaste(event: ClipboardEvent): void {
    if (this.isDisabled()) {
      return;
    }
    event.preventDefault();
    const raw = event.clipboardData?.getData('text') || '';
    const cleaned = this.integerOnly() ? raw.replace(/\D/g, '') : raw.trim();
    const len = Math.max(1, this.length());
    const clipped = cleaned.slice(0, len);
    if (!clipped) {
      return;
    }
    const chars = Array.from({ length: len }, (_, i) => clipped[i] ?? '');
    this.commitCells(chars);
    const focusIdx = Math.min(clipped.length, len - 1);
    this.focusCell(focusIdx);
  }

  protected onCellBlur(): void {
    this.onTouchedFn();
  }

  private commitCells(chars: string[]): void {
    const nextVal = chars.join('');
    this.internalCellValues.set(chars);
    this.lastEmittedValue = nextVal;
    this.value.set(nextVal);
    this.onChangeFn(nextVal);
    if (chars.every((c) => c.length === 1) && chars.length === Math.max(1, this.length())) {
      this.complete.emit(nextVal);
    }
  }

  private focusCell(index: number): void {
    const refs = this.inputRefs();
    const target = refs[index]?.nativeElement;
    if (target) {
      target.focus();
      target.select();
    }
  }
}

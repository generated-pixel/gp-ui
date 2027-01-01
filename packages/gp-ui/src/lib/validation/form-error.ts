import {
  Component,
  input,
  signal,
  computed,
  effect,
  inject,
  ElementRef,
  AfterContentInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  DOCUMENT
} from '@angular/core';

import { GpEditableBase } from '../base/gp-editable-base';
import { GpValidationError } from './types';
import { GpIcon } from '../icons/icon';

export type GpFormErrorPlacement = 'below' | 'inline' | 'tooltip';

/**
 * Standalone validation error control for gp-ui and native form controls.
 * Can attach to a GpEditableBase control (`[control]`), any DOM element (`[target]` or `for="inputId"`),
 * or wrap any input/component directly via `<ng-content />`.
 * Automatically validates empty required fields on blur and supports `'below'`, `'inline'`, and `'tooltip'` placements.
 */
@Component({
  selector: 'gp-form-error',
  imports: [GpIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './form-error.html',
  styleUrl: './form-error.scss'
})
export class GpFormError implements AfterContentInit, OnDestroy {
  private readonly hostEl = inject(ElementRef<HTMLElement>);
  private readonly document = inject(DOCUMENT);

  /** Target gp-ui control to observe for validation errors */
  public control = input<GpEditableBase | undefined>();

  /** Target native input/textarea/select or wrapper HTMLElement to attach blur validation to */
  public target = input<HTMLElement | undefined>();

  /** Target element ID to attach blur validation to (e.g. for="email-input") */
  public htmlFor = input<string | undefined>(undefined, { alias: 'for' });

  /** Explicit errors array */
  public errors = input<GpValidationError[] | string[] | null | undefined>();

  /** Single error message override */
  public message = input<string | null | undefined>();

  /** Whether to treat the attached/wrapped field as required (also auto-detected from HTML `required` or `control.required()`) */
  public required = input<boolean>(false);

  /** Default message displayed when a required field is left empty on blur */
  public requiredMessage = input<string>('This field is required');

  /** Automatically validate empty required fields when the user leaves (blurs) the field */
  public validateOnBlur = input<boolean>(true);

  /** Error display placement relative to the field */
  public placement = input<GpFormErrorPlacement>('below');

  /** Whether to show only the first error or all errors (defaults to true) */
  public showFirstOnly = input<boolean>(true);

  protected readonly hasProjectedContent = signal<boolean>(false);
  protected readonly blurRequiredInvalid = signal<boolean>(false);
  protected readonly tooltipOpen = signal<boolean>(false);

  private readonly projectedInputEl = signal<HTMLElement | null>(null);
  private attachedEl: HTMLElement | null = null;
  private detachListeners: (() => void) | null = null;

  constructor() {
    effect((onCleanup) => {
      const targetEl = this.target();
      const targetId = this.htmlFor();
      const projectedEl = this.projectedInputEl();
      const enabled = this.validateOnBlur();

      this.cleanupAttachedListeners();

      if (!enabled) {
        this.blurRequiredInvalid.set(false);
        return;
      }

      const resolved = this.resolveFocusableElement(targetEl, targetId, projectedEl);
      if (resolved) {
        this.attachToElement(resolved);
      }

      onCleanup(() => {
        this.cleanupAttachedListeners();
      });
    });
  }

  public ngAfterContentInit(): void {
    const contentHost = this.hostEl.nativeElement.querySelector('.gp-form-error__content') as HTMLElement | null;
    if (!contentHost) {
      return;
    }
    const hasChild = contentHost.children.length > 0;
    this.hasProjectedContent.set(hasChild);
    if (hasChild) {
      const inputEl = contentHost.querySelector('input, textarea, select') as HTMLElement | null;
      this.projectedInputEl.set(inputEl);
    }
  }

  public ngOnDestroy(): void {
    this.cleanupAttachedListeners();
  }

  private readonly controlRequiredInvalid = computed<boolean>(() => {
    if (!this.validateOnBlur()) {
      return false;
    }
    const ctrl = this.control();
    if (!ctrl) {
      return false;
    }
    const isReq = this.required() || ctrl.required();
    if (!isReq || !ctrl.isTouched()) {
      return false;
    }
    const val = ctrl.internalValue();
    return val === null || val === undefined || (typeof val === 'string' && val.trim() === '');
  });

  public hasErrors(): boolean {
    if (this.message()) {
      return true;
    }
    const ctrl = this.control();
    if (ctrl && ctrl.isInvalid()) {
      return true;
    }
    if (this.controlRequiredInvalid() || this.blurRequiredInvalid()) {
      return true;
    }
    const errs = this.errors();
    if (errs && errs.length > 0) {
      return true;
    }
    return false;
  }

  public firstErrorMessage(): string | null {
    const msg = this.message();
    if (msg) {
      return msg;
    }
    const ctrl = this.control();
    if (ctrl) {
      const ctrlErrors = ctrl.errors();
      if (
        ctrlErrors.length > 0 &&
        ctrlErrors[0].rule === 'required' &&
        this.requiredMessage() !== 'This field is required'
      ) {
        return this.requiredMessage();
      }
      const ctrlErr = ctrl.firstError();
      if (ctrlErr) {
        return ctrlErr;
      }
    }
    const errs = this.errors();
    if (errs && errs.length > 0) {
      const first = errs[0];
      return typeof first === 'string' ? first : first.message;
    }
    if (this.controlRequiredInvalid() || this.blurRequiredInvalid()) {
      return this.requiredMessage();
    }
    return null;
  }

  public getErrorList(): GpValidationError[] {
    const msg = this.message();
    if (msg) {
      return [{ rule: 'explicit', message: msg }];
    }
    const ctrl = this.control();
    if (ctrl && ctrl.errors().length > 0) {
      const customReq = this.requiredMessage() !== 'This field is required' ? this.requiredMessage() : null;
      return customReq
        ? ctrl.errors().map((e) => (e.rule === 'required' ? { ...e, message: customReq } : e))
        : ctrl.errors();
    }
    const errs = this.errors();
    if (errs && errs.length > 0) {
      return errs.map((err) => (typeof err === 'string' ? { rule: 'explicit', message: err } : err));
    }
    if (this.controlRequiredInvalid() || this.blurRequiredInvalid()) {
      return [{ rule: 'required', message: this.requiredMessage() }];
    }
    return [];
  }

  protected toggleTooltip(): void {
    this.tooltipOpen.update((v) => !v);
  }

  protected showTooltip(): void {
    this.tooltipOpen.set(true);
  }

  protected hideTooltip(): void {
    this.tooltipOpen.set(false);
  }

  private resolveFocusableElement(
    targetEl: HTMLElement | undefined,
    targetId: string | undefined,
    projectedEl: HTMLElement | null
  ): HTMLElement | null {
    const candidate =
      targetEl ?? (targetId ? this.document.getElementById(targetId) : null) ?? projectedEl;
    if (!candidate) {
      return null;
    }
    const tag = candidate.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') {
      return candidate;
    }
    return (candidate.querySelector('input, textarea, select') as HTMLElement | null) ?? candidate;
  }

  private isElementRequired(el: HTMLElement): boolean {
    if (this.required()) {
      return true;
    }
    if (el.hasAttribute('required') || el.getAttribute('aria-required') === 'true') {
      return true;
    }
    return false;
  }

  private isElementEmpty(el: HTMLElement): boolean {
    if (el instanceof HTMLInputElement) {
      if (el.type === 'checkbox' || el.type === 'radio') {
        return !el.checked;
      }
      return el.value.trim() === '';
    }
    if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
      return el.value.trim() === '';
    }
    return false;
  }

  private syncInvalidAttributes(el: HTMLElement, invalid: boolean): void {
    if (invalid) {
      el.setAttribute('aria-invalid', 'true');
      el.classList.add('gp-input-invalid');
    } else {
      el.removeAttribute('aria-invalid');
      el.classList.remove('gp-input-invalid');
    }
  }

  private attachToElement(el: HTMLElement): void {
    this.attachedEl = el;

    const handleBlur = () => {
      if (!this.isElementRequired(el)) {
        return;
      }
      const empty = this.isElementEmpty(el);
      this.blurRequiredInvalid.set(empty);
      this.syncInvalidAttributes(el, empty);
    };

    const handleInput = () => {
      if (!this.blurRequiredInvalid()) {
        return;
      }
      const empty = this.isElementEmpty(el);
      if (!empty) {
        this.blurRequiredInvalid.set(false);
        this.syncInvalidAttributes(el, false);
      }
    };

    el.addEventListener('blur', handleBlur);
    el.addEventListener('input', handleInput);
    el.addEventListener('change', handleInput);

    this.detachListeners = () => {
      el.removeEventListener('blur', handleBlur);
      el.removeEventListener('input', handleInput);
      el.removeEventListener('change', handleInput);
    };
  }

  private cleanupAttachedListeners(): void {
    if (this.detachListeners) {
      this.detachListeners();
      this.detachListeners = null;
    }
    if (this.attachedEl) {
      this.syncInvalidAttributes(this.attachedEl, false);
      this.attachedEl = null;
    }
  }
}

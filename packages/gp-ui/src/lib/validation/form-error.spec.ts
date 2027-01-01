import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GpFormError, GpFormErrorPlacement } from './form-error';
import { GpInputText } from '../components/form/input-text/input-text';

@Component({
  standalone: true,
  imports: [GpFormError],
  template: `
    <gp-form-error [placement]="placement" [required]="true" [requiredMessage]="requiredMessage">
      <input id="wrapped-input" type="text" />
    </gp-form-error>
  `
})
class WrappedHostComponent {
  placement: GpFormErrorPlacement = 'inline';
  requiredMessage = 'Name is required';
}

@Component({
  standalone: true,
  imports: [GpFormError],
  template: `
    <input #targetInput id="attached-input" type="text" required />
    <gp-form-error [target]="targetInput" [placement]="placement" requiredMessage="Email is required" />
  `
})
class AttachedTargetHostComponent {
  placement: GpFormErrorPlacement = 'tooltip';
}

@Component({
  standalone: true,
  imports: [GpFormError, GpInputText],
  template: `
    <gp-input-text #gpInput [required]="true" placeholder="Enter value" />
    <gp-form-error [control]="gpInput" placement="below" requiredMessage="Field cannot be empty" />
  `
})
class ControlHostComponent {}

describe('GpFormError', () => {
  it('should show required error on blur and clear on input when wrapping a native input', async () => {
    await TestBed.configureTestingModule({
      imports: [WrappedHostComponent]
    }).compileComponents();

    const fixture: ComponentFixture<WrappedHostComponent> = TestBed.createComponent(WrappedHostComponent);
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('#wrapped-input');
    expect(fixture.nativeElement.querySelector('.gp-form-error-text')).toBeNull();

    // Blur while empty -> triggers required error
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    const errText: HTMLElement = fixture.nativeElement.querySelector('.gp-form-error-text');
    expect(errText).toBeTruthy();
    expect(errText.textContent?.trim()).toBe('Name is required');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.classList.contains('gp-input-invalid')).toBe(true);

    // Type value -> clears required error
    input.value = 'Jane';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.gp-form-error-text')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(input.classList.contains('gp-input-invalid')).toBe(false);
  });

  it('should attach to a sibling input via [target] and render tooltip placement', async () => {
    await TestBed.configureTestingModule({
      imports: [AttachedTargetHostComponent]
    }).compileComponents();

    const fixture: ComponentFixture<AttachedTargetHostComponent> = TestBed.createComponent(AttachedTargetHostComponent);
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('#attached-input');
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector('.gp-form-error-tooltip-trigger');
    const popover: HTMLElement = fixture.nativeElement.querySelector('.gp-form-error-tooltip-popover');
    expect(trigger).toBeTruthy();
    expect(popover.textContent?.trim()).toBe('Email is required');
    expect(popover.classList.contains('gp-form-error-tooltip-popover--open')).toBe(false);

    trigger.click();
    fixture.detectChanges();
    expect(popover.classList.contains('gp-form-error-tooltip-popover--open')).toBe(true);
  });

  it('should show required error on blur for a GpEditableBase control with [required]="true"', async () => {
    await TestBed.configureTestingModule({
      imports: [ControlHostComponent]
    }).compileComponents();

    const fixture: ComponentFixture<ControlHostComponent> = TestBed.createComponent(ControlHostComponent);
    fixture.detectChanges();

    const nativeInput: HTMLInputElement = fixture.nativeElement.querySelector('gp-input-text input');
    expect(fixture.nativeElement.querySelector('.gp-form-error-text')).toBeNull();

    nativeInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    const errText: HTMLElement = fixture.nativeElement.querySelector('.gp-form-error-text');
    expect(errText).toBeTruthy();
    expect(errText.textContent?.trim()).toBe('Field cannot be empty');

    nativeInput.value = 'Hello';
    nativeInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.gp-form-error-text')).toBeNull();
  });
});

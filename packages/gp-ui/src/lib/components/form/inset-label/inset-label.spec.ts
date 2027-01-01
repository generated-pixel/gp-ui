import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GpInsetLabel } from './inset-label';

describe('GpInsetLabel', () => {
  let component: GpInsetLabel;
  let fixture: ComponentFixture<GpInsetLabel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GpInsetLabel]
    }).compileComponents();

    fixture = TestBed.createComponent(GpInsetLabel);
    component = fixture.componentInstance;
  });

  it('should create the inset label component', () => {
    expect(component).toBeTruthy();
  });

  it('should render built-in gp-label with required, optional, icon, severity, size, and helpText when text is set', () => {
    fixture.componentRef.setInput('for', 'first-name');
    fixture.componentRef.setInput('text', 'First Name');
    fixture.componentRef.setInput('icon', 'user');
    fixture.componentRef.setInput('required', true);
    fixture.componentRef.setInput('optional', true);
    fixture.componentRef.setInput('optionalText', '(opt)');
    fixture.componentRef.setInput('size', 'sm');
    fixture.componentRef.setInput('severity', 'danger');
    fixture.componentRef.setInput('disabled', true);
    fixture.componentRef.setInput('helpText', 'Enter your legal first name');
    fixture.detectChanges();

    const wrapper: HTMLElement = fixture.nativeElement.querySelector('.gp-inset-label');
    expect(wrapper.classList.contains('gp-inset-label--sm')).toBe(true);
    expect(wrapper.classList.contains('gp-inset-label--danger')).toBe(true);
    expect(wrapper.classList.contains('gp-inset-label--disabled')).toBe(true);
    expect(wrapper.classList.contains('gp-inset-label--required')).toBe(true);
    expect(wrapper.classList.contains('gp-inset-label--optional')).toBe(true);

    const label: HTMLLabelElement = fixture.nativeElement.querySelector('label.gp-label');
    expect(label).toBeTruthy();
    expect(label.getAttribute('for')).toBe('first-name');
    expect(label.textContent).toContain('First Name');
    expect(label.querySelector('.gp-label-required')).toBeTruthy();
    expect(label.querySelector('.gp-label__optional-text')?.textContent?.trim()).toBe('(opt)');
    expect(label.querySelector('.gp-label__icon')).toBeTruthy();
    expect(label.querySelector('.gp-label__help-icon')?.getAttribute('title')).toBe('Enter your legal first name');
  });

  it('should not render built-in gp-label when text is omitted (projected label mode)', () => {
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();

    const wrapper: HTMLElement = fixture.nativeElement.querySelector('.gp-inset-label');
    expect(wrapper.classList.contains('gp-inset-label--required')).toBe(true);
    expect(fixture.nativeElement.querySelector('gp-label')).toBeNull();
  });
});

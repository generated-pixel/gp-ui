import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GpFloatLabel } from './float-label';

describe('GpFloatLabel', () => {
  let component: GpFloatLabel;
  let fixture: ComponentFixture<GpFloatLabel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GpFloatLabel]
    }).compileComponents();

    fixture = TestBed.createComponent(GpFloatLabel);
    component = fixture.componentInstance;
  });

  it('should create the float label component', () => {
    expect(component).toBeTruthy();
  });

  it('should render built-in gp-label with required, optional, icon, severity, size, and helpText when text is set', () => {
    fixture.componentRef.setInput('for', 'email-input');
    fixture.componentRef.setInput('text', 'Email Address');
    fixture.componentRef.setInput('icon', 'envelope');
    fixture.componentRef.setInput('required', true);
    fixture.componentRef.setInput('optional', true);
    fixture.componentRef.setInput('optionalText', '(if applicable)');
    fixture.componentRef.setInput('size', 'lg');
    fixture.componentRef.setInput('severity', 'primary');
    fixture.componentRef.setInput('disabled', true);
    fixture.componentRef.setInput('helpText', 'Used for notifications');
    fixture.detectChanges();

    const wrapper: HTMLElement = fixture.nativeElement.querySelector('.gp-floatlabel');
    expect(wrapper.classList.contains('gp-floatlabel--lg')).toBe(true);
    expect(wrapper.classList.contains('gp-floatlabel--primary')).toBe(true);
    expect(wrapper.classList.contains('gp-floatlabel--disabled')).toBe(true);
    expect(wrapper.classList.contains('gp-floatlabel--required')).toBe(true);
    expect(wrapper.classList.contains('gp-floatlabel--optional')).toBe(true);

    const label: HTMLLabelElement = fixture.nativeElement.querySelector('label.gp-label');
    expect(label).toBeTruthy();
    expect(label.getAttribute('for')).toBe('email-input');
    expect(label.textContent).toContain('Email Address');
    expect(label.querySelector('.gp-label-required')).toBeTruthy();
    expect(label.querySelector('.gp-label__optional-text')?.textContent?.trim()).toBe('(if applicable)');
    expect(label.querySelector('.gp-label__icon')).toBeTruthy();
    expect(label.querySelector('.gp-label__help-icon')?.getAttribute('title')).toBe('Used for notifications');
  });

  it('should not render built-in gp-label when text is omitted (projected label mode)', () => {
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();

    const wrapper: HTMLElement = fixture.nativeElement.querySelector('.gp-floatlabel');
    expect(wrapper.classList.contains('gp-floatlabel--required')).toBe(true);
    expect(fixture.nativeElement.querySelector('gp-label')).toBeNull();
  });
});

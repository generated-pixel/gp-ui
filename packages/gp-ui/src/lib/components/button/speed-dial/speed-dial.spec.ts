import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GpSpeedDial } from './speed-dial';

describe('GpSpeedDial', () => {
  let component: GpSpeedDial;
  let fixture: ComponentFixture<GpSpeedDial>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GpSpeedDial]
    }).compileComponents();

    fixture = TestBed.createComponent(GpSpeedDial);
    component = fixture.componentInstance;
  });

  it('should create the speed dial component', () => {
    expect(component).toBeTruthy();
  });

  it('should preserve base, direction, open, and custom styleClass classes when toggled', () => {
    fixture.componentRef.setInput('direction', 'right');
    fixture.componentRef.setInput('styleClass', 'custom-dial');
    fixture.componentRef.setInput('model', [{ label: 'Add', icon: 'plus' }]);
    fixture.detectChanges();

    const root = fixture.nativeElement.querySelector('.gp-speed-dial') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.classList.contains('gp-speed-dial--right')).toBe(true);
    expect(root.classList.contains('gp-speed-dial-direction-right')).toBe(true);
    expect(root.classList.contains('custom-dial')).toBe(true);
    expect(root.classList.contains('gp-speed-dial--open')).toBe(false);

    component.toggle();
    fixture.detectChanges();

    expect(root.classList.contains('gp-speed-dial--open')).toBe(true);
    expect(fixture.nativeElement.querySelectorAll('.gp-speed-dial__item').length).toBe(1);
  });
});

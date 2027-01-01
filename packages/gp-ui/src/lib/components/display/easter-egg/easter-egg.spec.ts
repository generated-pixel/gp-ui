import { TestBed } from '@angular/core/testing';
import { GpEasterEgg } from './easter-egg';

describe('GpEasterEgg', () => {
  it('summons via secretWord, purrs when petted, and dismisses cleanly', () => {
    TestBed.configureTestingModule({ imports: [GpEasterEgg] });
    const fixture = TestBed.createComponent(GpEasterEgg);
    fixture.detectChanges();

    expect(fixture.componentInstance.active()).toBe(false);

    for (const ch of 'meow') {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ch }));
    }
    fixture.detectChanges();

    expect(fixture.componentInstance.active()).toBe(true);
    expect(fixture.nativeElement.querySelector('.gp-easter-egg')).not.toBeNull();

    fixture.componentInstance.pet();
    fixture.detectChanges();
    expect(fixture.componentInstance.purrCount()).toBe(1);
    expect(fixture.componentInstance.mood()).toBe('purr');
    expect(fixture.componentInstance.rainbows().length).toBeGreaterThanOrEqual(8);
    expect(fixture.nativeElement.querySelectorAll('.gp-easter-egg__rainbow').length).toBeGreaterThanOrEqual(8);
    expect(fixture.componentInstance.bubbleText().length).toBeGreaterThan(0);

    fixture.componentInstance.dismiss();
    fixture.detectChanges();
    expect(fixture.componentInstance.active()).toBe(false);
  });
});

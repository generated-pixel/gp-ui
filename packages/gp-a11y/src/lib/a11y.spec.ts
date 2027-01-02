import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { GpA11yService, provideGpA11y } from './services/a11y.service';
import { GpA11yWidget } from './components/a11y-widget/a11y-widget';
import { GpA11ySkipLinks } from './components/skip-links/skip-links';

describe('@generatedpixel/gp-a11y', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-gp-a11y-dyslexia');
    document.documentElement.removeAttribute('data-gp-a11y-contrast');
    document.documentElement.removeAttribute('data-gp-a11y-pause-motion');
    document.documentElement.style.removeProperty('--gp-a11y-font-scale');
  });

  it('applies and resets accessibility profiles and syncs document attributes', () => {
    TestBed.configureTestingModule({
      providers: [provideGpA11y({ storageKey: null })]
    });

    const service = TestBed.inject(GpA11yService);
    expect(service.activeCount()).toBe(0);

    service.toggleProfile('cognitiveDisability');
    TestBed.flushEffects();

    expect(service.activeProfile()).toBe('cognitiveDisability');
    expect(service.preferences().dyslexiaFont).toBe(true);
    expect(service.activeCount()).toBeGreaterThan(0);
    expect(document.documentElement.getAttribute('data-gp-a11y-dyslexia')).toBe('true');

    service.resetAll();
    TestBed.flushEffects();

    expect(service.activeProfile()).toBeNull();
    expect(service.activeCount()).toBe(0);
    expect(document.documentElement.hasAttribute('data-gp-a11y-dyslexia')).toBe(false);
  });

  it('clamps fontScale within [0.85, 2.0] and announces changes', () => {
    TestBed.configureTestingModule({
      providers: [provideGpA11y({ storageKey: null })]
    });

    const service = TestBed.inject(GpA11yService);
    service.stepFontScale(0.25);
    TestBed.flushEffects();
    expect(service.preferences().fontScale).toBe(1.25);
    expect(document.documentElement.style.getPropertyValue('--gp-a11y-font-scale')).toBe('1.25');
    expect(service.lastAnnouncement()).toContain('125 percent');

    service.stepFontScale(5);
    expect(service.preferences().fontScale).toBe(2);

    service.stepFontScale(-5);
    expect(service.preferences().fontScale).toBe(0.85);
  });

  it('renders <gp-a11y-widget> trigger and toggles panel dialog', () => {
    TestBed.configureTestingModule({
      imports: [GpA11yWidget],
      providers: [provideGpA11y({ storageKey: null, organizationName: 'Generated Pixel' })]
    });

    const fixture = TestBed.createComponent(GpA11yWidget);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('.gp-a11y-trigger') as HTMLButtonElement;
    expect(trigger).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.gp-a11y-panel')).toBeNull();

    trigger.click();
    fixture.detectChanges();

    const panel = fixture.nativeElement.querySelector('.gp-a11y-panel') as HTMLElement;
    expect(panel).toBeTruthy();
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.getAttribute('aria-modal')).toBe('true');
  });

  it('renders <gp-a11y-skip-links> navigation landmark', () => {
    TestBed.configureTestingModule({
      imports: [GpA11ySkipLinks]
    });

    const fixture = TestBed.createComponent(GpA11ySkipLinks);
    fixture.detectChanges();

    const links = fixture.nativeElement.querySelectorAll('.gp-a11y-skip-links__item');
    expect(links.length).toBe(2);
  });
});

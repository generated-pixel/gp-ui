import { TestBed } from '@angular/core/testing';
import { GpThemeService, provideGpTheme } from './theme.service';

describe('GpThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-gp-theme');
    document.documentElement.removeAttribute('data-gp-mode');
    document.documentElement.removeAttribute('data-gp-density');
  });

  it('initializes with provideGpTheme defaults and updates DOM attributes', () => {
    TestBed.configureTestingModule({
      providers: [
        provideGpTheme({
          defaultTheme: 'obsidian',
          defaultMode: 'dark',
          defaultDensity: 'compact',
          persist: false
        })
      ]
    });

    const service = TestBed.inject(GpThemeService);
    expect(service.theme()).toBe('obsidian');
    expect(service.mode()).toBe('dark');
    expect(service.isDark()).toBe(true);
    expect(service.density()).toBe('compact');
    expect(document.documentElement.getAttribute('data-gp-theme')).toBe('obsidian');
    expect(document.documentElement.getAttribute('data-gp-mode')).toBe('dark');
    expect(document.documentElement.getAttribute('data-gp-density')).toBe('compact');
  });

  it('toggles mode, updates density, and manages custom CSS tokens reactively', () => {
    TestBed.configureTestingModule({
      providers: [provideGpTheme({ defaultMode: 'light', persist: false })]
    });

    const service = TestBed.inject(GpThemeService);
    expect(service.isDark()).toBe(false);

    const next = service.toggleMode();
    expect(next).toBe('dark');
    expect(service.isDark()).toBe(true);

    service.setDensity('spacious', false);
    expect(service.density()).toBe('spacious');
    expect(document.documentElement.getAttribute('data-gp-density')).toBe('spacious');

    service.setToken('primary', '#123456');
    expect(document.documentElement.style.getPropertyValue('--gp-primary')).toBe('#123456');

    service.resetTokens();
    expect(document.documentElement.style.getPropertyValue('--gp-primary')).toBe('');
  });
});

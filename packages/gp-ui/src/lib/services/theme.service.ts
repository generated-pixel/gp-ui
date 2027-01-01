/**
 * @file theme.service.ts
 * Angular Signal-native, SSR-safe Theme Service and `provideGpTheme()` provider for @generatedpixel/gp-ui.
 * Works standalone via DOM attributes/CSS custom properties or integrates seamlessly with GpThemeManager from @generatedpixel/gp-ui-theme.
 */

import {
  Injectable,
  InjectionToken,
  EnvironmentProviders,
  makeEnvironmentProviders,
  inject,
  signal,
  computed,
  PLATFORM_ID,
  DestroyRef
} from '@angular/core';
import { isPlatformBrowser, DOCUMENT } from '@angular/common';

export type GpUiThemeMode = 'light' | 'dark' | 'system';
export type GpUiThemeDensity = 'compact' | 'comfortable' | 'spacious';

export interface GpThemeManagerAdapter {
  initSystemTheme?: (defaultTheme?: string, defaultMode?: any) => any;
  setTheme?: (theme: any, persist?: boolean) => void;
  applyDeltaTheme?: (delta: any, persist?: boolean, useViewTransition?: boolean) => void;
  setMode?: (mode: any, persist?: boolean) => void;
  setDensity?: (density: GpUiThemeDensity, persist?: boolean) => void;
  setCustomToken?: (name: string, value: string) => void;
  resetCustomTokens?: () => void;
  onChange?: (listener: (state: any) => void) => () => void;
}

export interface GpThemeProviderConfig {
  /** Default theme ID (e.g. 'default', 'obsidian', 'slate', 'sand', 'ocean'). */
  defaultTheme?: string;
  /** Default color mode ('light' | 'dark' | 'system'). */
  defaultMode?: GpUiThemeMode;
  /** Default density scale ('compact' | 'comfortable' | 'spacious'). */
  defaultDensity?: GpUiThemeDensity;
  /** Persist user choices to localStorage. Defaults to true. */
  persist?: boolean;
  /** Optional adapter (e.g. GpThemeManager from @generatedpixel/gp-ui-theme) for dynamic stylesheet injection. */
  manager?: GpThemeManagerAdapter;
}

export const GP_THEME_CONFIG = new InjectionToken<GpThemeProviderConfig>('GP_THEME_CONFIG');

/**
 * Provides initial theme configuration for `GpThemeService` in standalone Angular applications.
 */
export function provideGpTheme(config: GpThemeProviderConfig): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: GP_THEME_CONFIG, useValue: config }]);
}

@Injectable({
  providedIn: 'root'
})
export class GpThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly config = inject(GP_THEME_CONFIG, { optional: true }) ?? {};
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly _theme = signal<string>(this.config.defaultTheme ?? 'default');
  private readonly _mode = signal<GpUiThemeMode>(this.config.defaultMode ?? 'system');
  private readonly _density = signal<GpUiThemeDensity>(this.config.defaultDensity ?? 'comfortable');
  private readonly _systemDark = signal<boolean>(false);

  /** Active theme ID */
  public readonly theme = this._theme.asReadonly();

  /** Configured mode preference ('light' | 'dark' | 'system') */
  public readonly mode = this._mode.asReadonly();

  /** Active UI density ('compact' | 'comfortable' | 'spacious') */
  public readonly density = this._density.asReadonly();

  /** Numeric scale multiplier corresponding to active UI density (0.85 | 1 | 1.15) */
  public readonly densityScale = computed<number>(() => {
    switch (this._density()) {
      case 'compact':
        return 0.85;
      case 'spacious':
        return 1.15;
      default:
        return 1;
    }
  });

  /** Effective resolved color scheme ('light' | 'dark') */
  public readonly activeMode = computed<'light' | 'dark'>(() => {
    const mode = this._mode();
    if (mode === 'system') {
      return this._systemDark() ? 'dark' : 'light';
    }
    return mode;
  });

  /** Convenience signal: true when effective color scheme is dark */
  public readonly isDark = computed<boolean>(() => this.activeMode() === 'dark');

  constructor() {
    if (!this.isBrowser) {
      return;
    }

    const persist = this.config.persist !== false;
    const manager = this.config.manager;

    // Detect OS color scheme & subscribe to live changes
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      this._systemDark.set(mq.matches);
      const onMediaChange = (e: MediaQueryListEvent) => {
        this._systemDark.set(e.matches);
        if (this._mode() === 'system' && !manager) {
          this.syncDomAttributes();
        }
      };
      mq.addEventListener('change', onMediaChange);
      this.destroyRef.onDestroy(() => mq.removeEventListener('change', onMediaChange));
    }

    if (manager?.initSystemTheme) {
      manager.initSystemTheme(this.config.defaultTheme ?? 'default', this.config.defaultMode ?? 'system');
      if (this.config.defaultDensity && manager.setDensity) {
        manager.setDensity(this.config.defaultDensity, false);
      }
      if (manager.onChange) {
        const unsub = manager.onChange((state) => {
          if (state?.theme) {
            this._theme.set(state.theme);
          }
          if (state?.mode === 'light' || state?.mode === 'dark' || state?.mode === 'system') {
            this._mode.set(state.mode);
          }
          if (state?.density === 'compact' || state?.density === 'comfortable' || state?.density === 'spacious') {
            this._density.set(state.density);
          }
        });
        this.destroyRef.onDestroy(unsub);
      }
    } else {
      if (persist && typeof localStorage !== 'undefined') {
        const savedTheme = localStorage.getItem('gp-theme-name');
        const savedMode = localStorage.getItem('gp-theme-mode') as GpUiThemeMode | null;
        const savedDensity = localStorage.getItem('gp-theme-density') as GpUiThemeDensity | null;
        if (savedTheme) {
          this._theme.set(savedTheme);
        }
        if (savedMode === 'light' || savedMode === 'dark' || savedMode === 'system') {
          this._mode.set(savedMode);
        }
        if (savedDensity === 'compact' || savedDensity === 'comfortable' || savedDensity === 'spacious') {
          this._density.set(savedDensity);
        }
      }
      this.syncDomAttributes();
    }
  }

  public setTheme(
    themeId: string,
    persist = this.config.persist !== false,
    useViewTransition = false
  ): void {
    const apply = () => {
      this._theme.set(themeId);
      if (!this.isBrowser) {
        return;
      }
      if (this.config.manager?.setTheme) {
        this.config.manager.setTheme(themeId, persist);
        return;
      }
      if (persist && typeof localStorage !== 'undefined') {
        localStorage.setItem('gp-theme-name', themeId);
      }
      this.syncDomAttributes();
    };

    this.runWithOptionalTransition(apply, useViewTransition);
  }

  public applyDeltaTheme(
    delta: { id: string },
    persist = this.config.persist !== false,
    useViewTransition = false
  ): void {
    this._theme.set(delta.id);
    if (!this.isBrowser) {
      return;
    }
    if (this.config.manager?.applyDeltaTheme) {
      this.config.manager.applyDeltaTheme(delta, persist, useViewTransition);
      return;
    }
    this.setTheme(delta.id, persist, useViewTransition);
  }

  public setMode(
    mode: GpUiThemeMode,
    persist = this.config.persist !== false,
    useViewTransition = false
  ): void {
    const apply = () => {
      this._mode.set(mode);
      if (!this.isBrowser) {
        return;
      }
      if (this.config.manager?.setMode) {
        this.config.manager.setMode(mode, persist);
        return;
      }
      if (persist && typeof localStorage !== 'undefined') {
        localStorage.setItem('gp-theme-mode', mode);
      }
      this.syncDomAttributes();
    };

    this.runWithOptionalTransition(apply, useViewTransition);
  }

  public toggleMode(): 'light' | 'dark' {
    const next: 'light' | 'dark' = this.isDark() ? 'light' : 'dark';
    this.setMode(next);
    return next;
  }

  public setDensity(density: GpUiThemeDensity, persist = this.config.persist !== false): void {
    this._density.set(density);
    if (!this.isBrowser) {
      return;
    }
    if (this.config.manager?.setDensity) {
      this.config.manager.setDensity(density, persist);
      return;
    }
    if (persist && typeof localStorage !== 'undefined') {
      localStorage.setItem('gp-theme-density', density);
    }
    this.syncDomAttributes();
  }

  public setToken(name: string, value: string): void {
    if (!this.isBrowser) {
      return;
    }
    if (this.config.manager?.setCustomToken) {
      this.config.manager.setCustomToken(name, value);
      return;
    }
    const varName = name.startsWith('--gp-') ? name : `--gp-${name}`;
    this.document.documentElement.style.setProperty(varName, value);
  }

  public resetTokens(): void {
    if (!this.isBrowser) {
      return;
    }
    if (this.config.manager?.resetCustomTokens) {
      this.config.manager.resetCustomTokens();
      return;
    }
    const style = this.document.documentElement.style;
    const toRemove: string[] = [];
    for (let i = 0; i < style.length; i++) {
      const prop = style[i];
      if (prop.startsWith('--gp-')) {
        toRemove.push(prop);
      }
    }
    toRemove.forEach((p) => style.removeProperty(p));
  }

  private syncDomAttributes(): void {
    const root = this.document.documentElement;
    const theme = this._theme();
    const effective = this.activeMode();
    const density = this._density();

    root.setAttribute('data-gp-theme', theme);
    root.setAttribute('data-gp-mode', effective);
    root.setAttribute('data-gp-density', density);

    const classesToRemove: string[] = ['gp-light', 'gp-dark'];
    root.classList.forEach((cls) => {
      if (cls.startsWith('gp-theme-')) {
        classesToRemove.push(cls);
      }
    });
    root.classList.remove(...classesToRemove);
    root.classList.add(`gp-theme-${theme}`, effective === 'dark' ? 'gp-dark' : 'gp-light');
  }

  private runWithOptionalTransition(fn: () => void, useViewTransition: boolean): void {
    if (!this.isBrowser || !useViewTransition) {
      fn();
      return;
    }
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const docWithTransition = this.document as Document & {
      startViewTransition?: (cb: () => void) => unknown;
    };

    if (!prefersReducedMotion && typeof docWithTransition.startViewTransition === 'function') {
      docWithTransition.startViewTransition(fn);
    } else {
      fn();
    }
  }
}

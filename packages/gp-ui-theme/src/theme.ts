/**
 * Design Token & Theme Management System for gp-ui
 * Supports JSON / TypeScript token architecture across Primitives, Semantic, and Component layers.
 * Injects compiled theme styles directly into document <head> at runtime.
 */
import {
  GpThemeDefinition,
  GpThemeOverride,
  GpThemeMode,
  GpThemeDensity,
  GpThemeCompileOptions,
  GpColorScheme,
  GpThemeMeta,
  GpThemeState,
  GpThemeTokens
} from './tokens/types';
import { builtInThemes, defaultTheme } from './tokens/presets';
import { coreDeltaThemes } from './tokens/core-themes';
import { deltaThemeToCss } from './tokens/delta-compiler';
import { GpDeltaThemeDefinition } from './tokens/schema';
import { baseTheme } from './tokens/base-theme';
import { extendTheme, themeToCss, flattenComponentTokens } from './tokens/compiler';
import { createThemeFromSeed, GpSeedThemeOptions } from './tokens/oklch';

export * from './tokens/types';
export * from './tokens/schema';
export * from './tokens/primitives';
export * from './tokens/base-theme';
export * from './tokens/compiler';
export * from './tokens/delta-compiler';
export * from './tokens/core-themes';
export * from './tokens/presets';
export * from './tokens/contrast';
export * from './tokens/oklch';
export * from './tokens/export';
export * from './tokens/ssr';

export class GpThemeManager {
  private static currentTheme = 'default';
  private static currentMode: GpThemeMode = 'system';
  private static currentDensity: GpThemeDensity = 'comfortable';
  private static compileOptions: GpThemeCompileOptions | undefined = { useLayer: true, layerName: 'gp.theme' };
  private static systemDarkQuery: MediaQueryList | null = null;
  private static initialized = false;
  private static listeners: Set<(state: GpThemeState) => void> = new Set();
  private static registeredDefinitions: Map<string, GpThemeDefinition> = new Map();

  /**
   * Curated v1.3.0 core themes (compact delta format)
   */
  public static readonly CORE_THEMES: GpThemeMeta[] = coreDeltaThemes.map((t) => ({
    id: t.id,
    name: t.name,
    description: t.description,
    primaryColor: t.palette.primary.light,
    accentColor: t.palette.primary.dark,
    lightSurface: t.palette.bg.light,
    darkSurface: t.palette.bg.dark
  }));

  /**
   * Built-in themes mapped to metadata
   */
  public static readonly BUILT_IN_THEMES: GpThemeMeta[] = builtInThemes.map((t) => ({
    id: t.id,
    name: t.name,
    description: t.description,
    primaryColor: t.light.semantic.primary.main,
    accentColor: t.dark.semantic.primary.main,
    lightSurface: t.light.semantic.surfaces.ground,
    darkSurface: t.dark.semantic.surfaces.ground
  }));

  /**
   * Initializes theme manager, detecting OS system color-scheme preference,
   * injecting the base/default theme stylesheet, and listening for real-time OS preference changes.
   */
  public static initSystemTheme(defaultThemeName = 'default', defaultMode: GpThemeMode = 'system'): GpThemeMode {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return 'light';
    }

    // Populate built-in definitions
    builtInThemes.forEach((t) => {
      GpThemeManager.registeredDefinitions.set(t.id, t);
    });

    if (GpThemeManager.initialized) {
      if (typeof document !== 'undefined' && !document.getElementById(`gp-theme-${defaultThemeName}`)) {
        const savedDensity = localStorage.getItem('gp-theme-density') as GpThemeDensity | null;
    if (savedDensity === 'compact' || savedDensity === 'comfortable' || savedDensity === 'spacious') {
      GpThemeManager.currentDensity = savedDensity;
    }

    GpThemeManager.injectTheme(GpThemeManager.getThemeDefinition(defaultThemeName));
      }
      return GpThemeManager.getActiveMode();
    }

    // Set up OS dark mode query
    GpThemeManager.systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');
    GpThemeManager.systemDarkQuery.addEventListener('change', () => {
      if (GpThemeManager.currentMode === 'system') {
        GpThemeManager.applyDomTheme();
      }
    });

    // Check stored theme name
    const savedTheme = localStorage.getItem('gp-theme-name');
    if (savedTheme) {
      GpThemeManager.currentTheme = savedTheme;
    } else {
      GpThemeManager.currentTheme = defaultThemeName;
    }

    // Check stored mode preference (with fallback for legacy 'gp-theme-preference')
    const savedMode = localStorage.getItem('gp-theme-mode') as GpThemeMode | null;
    const legacyMode = localStorage.getItem('gp-theme-preference');

    if (savedMode === 'light' || savedMode === 'dark' || savedMode === 'system') {
      GpThemeManager.currentMode = savedMode;
    } else if (legacyMode === 'gp-dark') {
      GpThemeManager.currentMode = 'dark';
    } else if (legacyMode === 'gp-light') {
      GpThemeManager.currentMode = 'light';
    } else {
      GpThemeManager.currentMode = defaultMode;
    }

    const savedDensity = localStorage.getItem('gp-theme-density') as GpThemeDensity | null;
    if (savedDensity === 'compact' || savedDensity === 'comfortable' || savedDensity === 'spacious') {
      GpThemeManager.currentDensity = savedDensity;
    }

    GpThemeManager.injectTheme(GpThemeManager.getThemeDefinition(defaultThemeName));

    GpThemeManager.applyDomTheme();
    GpThemeManager.initialized = true;

    return GpThemeManager.getActiveMode();
  }

  /**
   * Returns true if system preference is currently dark mode
   */
  public static isSystemDark(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  /**
   * Returns the effective active color mode ('light' or 'dark')
   */
  public static getActiveMode(): 'light' | 'dark' {
    if (GpThemeManager.currentMode === 'system') {
      return GpThemeManager.isSystemDark() ? 'dark' : 'light';
    }
    return GpThemeManager.currentMode === 'dark' || GpThemeManager.currentMode === 'gp-dark' ? 'dark' : 'light';
  }

  /**
   * Legacy alias for getActiveMode
   */
  public static getActiveTheme(): 'gp-light' | 'gp-dark' {
    return GpThemeManager.getActiveMode() === 'dark' ? 'gp-dark' : 'gp-light';
  }

  /**
   * Returns true if current active mode is dark
   */
  public static isDark(): boolean {
    return GpThemeManager.getActiveMode() === 'dark';
  }

  /**
   * Returns the current theme name/id (e.g. 'default', 'ocean', 'emerald', etc.)
   */
  public static getThemeName(): string {
    return GpThemeManager.currentTheme;
  }

  /**
   * Backwards compatible theme getter
   */
  public static getTheme(): string {
    return GpThemeManager.currentTheme;
  }

  /**
   * Returns the full JSON / TypeScript theme definition for the current or specified theme ID.
   */
  public static getThemeDefinition(themeId?: string): GpThemeDefinition {
    const id = themeId || GpThemeManager.currentTheme;
    return GpThemeManager.registeredDefinitions.get(id) || builtInThemes.find((t) => t.id === id) || defaultTheme;
  }

  /**
   * Returns all registered theme definition objects (built-in + dynamically registered).
   */
  public static getAllThemeDefinitions(): GpThemeDefinition[] {
    const defs: GpThemeDefinition[] = [];
    GpThemeManager.registeredDefinitions.forEach((def) => defs.push(def));
    return defs;
  }

  /**
   * Injects the compiled CSS for a specific theme definition directly into document <head>.
   */
  public static injectTheme(themeOrId: GpThemeDefinition | string): void {
    if (typeof document === 'undefined') {
      return;
    }

    const themeDef = typeof themeOrId === 'string' ? GpThemeManager.getThemeDefinition(themeOrId) : themeOrId;

    let styleEl = document.getElementById(`gp-theme-${themeDef.id}`) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = `gp-theme-${themeDef.id}`;
      styleEl.setAttribute('data-gp-theme-id', themeDef.id);
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = themeToCss(themeDef, GpThemeManager.compileOptions);
  }

  /**
   * Configure CSS compilation options (e.g. `{ useLayer: true, layerName: 'gp-theme' }`).
   */
  public static setCompileOptions(options?: GpThemeCompileOptions): void {
    GpThemeManager.compileOptions = options;
    if (typeof document !== 'undefined') {
      GpThemeManager.injectTheme(defaultTheme);
      const active = GpThemeManager.getThemeDefinition(GpThemeManager.currentTheme);
      if (active.id !== defaultTheme.id) {
        GpThemeManager.injectTheme(active);
      }
    }
  }

  /**
   * Injects the base/default theme immediately and loads additional presets only when selected.
   */
  public static injectAllThemes(): void {
    if (typeof document === 'undefined') {
      return;
    }

    GpThemeManager.injectTheme(defaultTheme);
    const activeTheme = GpThemeManager.getThemeDefinition(GpThemeManager.currentTheme);
    if (activeTheme.id !== defaultTheme.id) {
      GpThemeManager.injectTheme(activeTheme);
    }
  }

  /**
   * Injects and activates a compact v1.3.0 `GpDeltaThemeDefinition` (~1–2 KB CSS).
   * Supports optional View Transitions API smooth switching with `prefers-reduced-motion` guard.
   */
  public static applyDeltaTheme(
    delta: GpDeltaThemeDefinition,
    persist = true,
    useViewTransition = false
  ): void {
    if (typeof document === 'undefined') {
      return;
    }

    let styleEl = document.getElementById(`gp-theme-delta-${delta.id}`) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = `gp-theme-delta-${delta.id}`;
      styleEl.setAttribute('data-gp-theme-delta', delta.id);
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = deltaThemeToCss(delta, { inlineCompatAliases: true });

    const commit = () => {
      GpThemeManager.currentTheme = delta.id;
      if (persist && typeof localStorage !== 'undefined') {
        localStorage.setItem('gp-theme-name', delta.id);
      }
      document.documentElement.setAttribute('data-gp-theme', delta.id);
      Array.from(document.documentElement.classList)
        .filter((cls) => cls.startsWith('gp-theme-'))
        .forEach((cls) => document.documentElement.classList.remove(cls));
      document.documentElement.classList.add(`gp-theme-${delta.id}`);
      const state = GpThemeManager.getState();
      GpThemeManager.listeners.forEach((listener) => {
        try {
          listener(state);
        } catch (err) {
          console.error('Error in theme listener:', err);
        }
      });
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const docWithTransition = document as Document & {
      startViewTransition?: (cb: () => void) => unknown;
    };

    if (useViewTransition && !prefersReducedMotion && typeof docWithTransition.startViewTransition === 'function') {
      docWithTransition.startViewTransition(commit);
    } else {
      commit();
    }
  }

  /**
   * Sets the active theme by ID or definition and ensures its styles are injected into <head>.
   */
  public static setTheme(theme: string | GpThemeDefinition, persist = true): void {
    if (typeof document === 'undefined') {
      return;
    }

    if (typeof theme === 'object') {
      GpThemeManager.registerTheme(theme);
      GpThemeManager.currentTheme = theme.id;
    } else {
      if (theme === 'gp-light') {
        GpThemeManager.setMode('light', persist);
        return;
      }
      if (theme === 'gp-dark') {
        GpThemeManager.setMode('dark', persist);
        return;
      }
      if (theme === 'system') {
        GpThemeManager.setMode('system', persist);
        return;
      }
      GpThemeManager.currentTheme = theme;
    }

    if (persist && typeof localStorage !== 'undefined') {
      localStorage.setItem('gp-theme-name', GpThemeManager.currentTheme);
    }

    GpThemeManager.applyDomTheme();
  }

  /**
   * Sets the color mode ('light', 'dark', or 'system')
   */
  public static setMode(mode: GpThemeMode, persist = true): void {
    if (typeof document === 'undefined') {
      return;
    }

    const normalizedMode: GpThemeMode = mode === 'gp-dark' ? 'dark' : mode === 'gp-light' ? 'light' : mode;

    GpThemeManager.currentMode = normalizedMode;
    if (persist && typeof localStorage !== 'undefined') {
      localStorage.setItem('gp-theme-mode', normalizedMode);
      localStorage.setItem('gp-theme-preference', normalizedMode === 'system' ? 'system' : `gp-${normalizedMode}`);
    }

    GpThemeManager.applyDomTheme();
  }

  /**
   * Returns the configured mode setting ('light', 'dark', or 'system')
   */
  public static getMode(): GpThemeMode {
    return GpThemeManager.currentMode;
  }

  /**
   * Toggles between 'light' and 'dark' mode
   */
  public static toggleMode(): 'light' | 'dark' {
    const current = GpThemeManager.getActiveMode();
    const next: GpThemeMode = current === 'light' ? 'dark' : 'light';
    GpThemeManager.setMode(next, true);
    return next;
  }

  /**
   * Backwards compatible theme toggle (toggles light/dark mode)
   */
  public static toggleTheme(): 'gp-light' | 'gp-dark' {
    const next = GpThemeManager.toggleMode();
    return next === 'dark' ? 'gp-dark' : 'gp-light';
  }

  /**
   * Returns metadata for all available themes (built-in + dynamically registered)
   */
  public static getAvailableThemes(): GpThemeMeta[] {
    const list: GpThemeMeta[] = [];
    GpThemeManager.registeredDefinitions.forEach((def) => {
      list.push({
        id: def.id,
        name: def.name,
        description: def.description || '',
        primaryColor: def.light.semantic.primary.main,
        accentColor: def.dark.semantic.primary.main,
        lightSurface: def.light.semantic.surfaces.ground,
        darkSurface: def.dark.semantic.surfaces.ground
      });
    });
    return list.length > 0 ? list : GpThemeManager.BUILT_IN_THEMES;
  }

  /**
   * Sets the UI density scale ('compact', 'comfortable', or 'spacious').
   */
  public static setDensity(density: GpThemeDensity, persist = true): void {
    if (typeof document === 'undefined') {
      return;
    }
    GpThemeManager.currentDensity = density;
    if (persist && typeof localStorage !== 'undefined') {
      localStorage.setItem('gp-theme-density', density);
    }
    GpThemeManager.applyDomTheme();
  }

  /**
   * Returns the active UI density scale.
   */
  public static getDensity(): GpThemeDensity {
    return GpThemeManager.currentDensity;
  }

  /**
   * Generates a complete Light + Dark theme from a single brand seed color using OKLCH,
   * registers it, and optionally activates it immediately.
   */
  public static createSeedTheme(options: GpSeedThemeOptions, activate = true): GpThemeDefinition {
    const def = createThemeFromSeed(options);
    GpThemeManager.registerTheme(def);
    if (activate) {
      GpThemeManager.setTheme(def.id);
    }
    return def;
  }

  /**
   * Returns current snapshot of theme state
   */
  public static getState(): GpThemeState {
    const activeMode = GpThemeManager.getActiveMode();
    return {
      theme: GpThemeManager.currentTheme,
      mode: GpThemeManager.currentMode,
      activeMode,
      isDark: activeMode === 'dark',
      density: GpThemeManager.currentDensity
    };
  }

  /**
   * Subscribes to theme / mode changes
   */
  public static onChange(listener: (state: GpThemeState) => void): () => void {
    GpThemeManager.listeners.add(listener);
    listener(GpThemeManager.getState());
    return () => {
      GpThemeManager.listeners.delete(listener);
    };
  }

  /**
   * Dynamically registers a custom theme definition (or theme override based on baseTheme) at runtime,
   * compiling and injecting its styles directly into <head>.
   */
  public static registerTheme(themeOrOverride: GpThemeDefinition | GpThemeOverride): GpThemeDefinition {
    // If it's a partial override, extend from baseTheme
    const fullDefinition: GpThemeDefinition =
      'primitives' in themeOrOverride &&
      'light' in themeOrOverride &&
      'dark' in themeOrOverride &&
      (themeOrOverride as any).light?.semantic &&
      (themeOrOverride as any).dark?.semantic
        ? (themeOrOverride as GpThemeDefinition)
        : extendTheme(themeOrOverride as GpThemeOverride, baseTheme);

    GpThemeManager.registeredDefinitions.set(fullDefinition.id, fullDefinition);

    // Compile and inject CSS into DOM <head>
    GpThemeManager.injectTheme(fullDefinition);

    return fullDefinition;
  }

  private static applyDomTheme(): void {
    if (typeof document === 'undefined') {
      return;
    }

    const theme = GpThemeManager.currentTheme;
    const effectiveMode = GpThemeManager.getActiveMode();
    const legacyTheme = effectiveMode === 'dark' ? 'gp-dark' : 'gp-light';

    // Ensure the base theme is always present, then lazy-load the active preset.
    GpThemeManager.injectTheme(defaultTheme);
    const resolvedTheme = GpThemeManager.getThemeDefinition(theme);
    GpThemeManager.injectTheme(resolvedTheme);

    const root = document.documentElement;
    root.setAttribute('data-gp-theme', theme);
    root.setAttribute('data-gp-mode', effectiveMode);
    root.setAttribute('data-gp-density', GpThemeManager.currentDensity);

    const classesToRemove: string[] = ['gp-light', 'gp-dark'];
    root.classList.forEach((cls) => {
      if (cls.startsWith('gp-theme-')) {
        classesToRemove.push(cls);
      }
    });
    root.classList.remove(...classesToRemove);

    root.classList.add(`gp-theme-${theme}`);
    root.classList.add(legacyTheme);

    const state = GpThemeManager.getState();
    GpThemeManager.listeners.forEach((listener) => {
      try {
        listener(state);
      } catch (err) {
        console.error('Error in theme listener:', err);
      }
    });
  }

  public static setCustomToken(name: string, value: string): void {
    if (typeof document === 'undefined') {
      return;
    }
    const varName = name.startsWith('--gp-') ? name : `--gp-${name}`;
    document.documentElement.style.setProperty(varName, value);
  }

  public static setCustomTokens(tokens: Record<string, string>): void {
    Object.entries(tokens).forEach(([key, val]) => {
      GpThemeManager.setCustomToken(key, val);
    });
  }

  /**
   * Sets a specific component design token at runtime (e.g. setComponentToken('button', 'background', '#4f46e5'))
   */
  public static setComponentToken(component: string, keyPath: string, value: string): void {
    if (typeof document === 'undefined') {
      return;
    }
    const kebabPath = keyPath
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .toLowerCase()
      .replace(/\./g, '-');
    const varName = `--gp-${component.toLowerCase()}-${kebabPath}`;
    document.documentElement.style.setProperty(varName, value);
  }

  /**
   * Sets multiple component design tokens for a component at runtime
   */
  public static setComponentTokens(component: string, tokenObj: Record<string, any>): void {
    if (typeof document === 'undefined') {
      return;
    }
    const vars = flattenComponentTokens({ [component]: tokenObj }, '--gp');
    Object.entries(vars).forEach(([varName, val]) => {
      document.documentElement.style.setProperty(varName, String(val));
    });
  }

  public static resetCustomTokens(): void {
    if (typeof document === 'undefined') {
      return;
    }
    const style = document.documentElement.style;
    const props: string[] = [];
    for (let i = 0; i < style.length; i++) {
      const prop = style[i];
      if (prop.startsWith('--gp-')) {
        props.push(prop);
      }
    }
    props.forEach((p) => style.removeProperty(p));
  }

  /**
   * Configures scrollbar thumb color, hover color, track background, size, and border-radius at runtime.
   */
  public static setScrollbar(options: {
    thumb?: string;
    thumbHover?: string;
    track?: string;
    size?: string;
    radius?: string;
  }): void {
    if (options.thumb) {
      GpThemeManager.setCustomToken('--gp-scrollbar-thumb', options.thumb);
    }
    if (options.thumbHover) {
      GpThemeManager.setCustomToken('--gp-scrollbar-thumb-hover', options.thumbHover);
    }
    if (options.track) {
      GpThemeManager.setCustomToken('--gp-scrollbar-track', options.track);
    }
    if (options.size) {
      GpThemeManager.setCustomToken('--gp-scrollbar-size', options.size);
    }
    if (options.radius) {
      GpThemeManager.setCustomToken('--gp-scrollbar-radius', options.radius);
    }
  }
}

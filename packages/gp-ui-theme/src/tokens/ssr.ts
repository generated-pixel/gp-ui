/**
 * @generatedpixel/gp-ui-theme v1.3.0 — Zero-FOUC SSR / Head Bootstrap Helper
 * Generates a tiny inline `<script>` body to apply saved theme, color-scheme, and density
 * synchronously before first paint.
 */
import { GpColorScheme, GpThemeDensity } from './types';

export interface GpThemeBootstrapOptions {
  defaultTheme?: string;
  defaultMode?: GpColorScheme;
  defaultDensity?: GpThemeDensity;
  themeStorageKey?: string;
  modeStorageKey?: string;
  densityStorageKey?: string;
}

/**
 * Returns a minimal, self-contained JavaScript snippet suitable for embedding in `<head>`
 * (or SSR HTML templates) to prevent Flash of Unstyled / Wrong Theme (FOUC).
 */
export function getThemeBootstrapScript(options: GpThemeBootstrapOptions = {}): string {
  const {
    defaultTheme = 'default',
    defaultMode = 'system',
    defaultDensity = 'comfortable',
    themeStorageKey = 'gp-theme-name',
    modeStorageKey = 'gp-theme-mode',
    densityStorageKey = 'gp-theme-density'
  } = options;

  const safe = (v: string) => JSON.stringify(v).replace(/</g, '\\u003c');

  return `(function(){try{var d=document.documentElement,s=localStorage;var t=s.getItem(${safe(themeStorageKey)})||${safe(defaultTheme)};var m=s.getItem(${safe(modeStorageKey)})||s.getItem('gp-theme-preference')||${safe(defaultMode)};var n=s.getItem(${safe(densityStorageKey)})||${safe(defaultDensity)};var dark=m==='dark'||m==='gp-dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);d.setAttribute('data-gp-theme',t);d.setAttribute('data-gp-mode',dark?'dark':'light');d.setAttribute('data-gp-density',n);d.classList.add('gp-theme-'+t);d.classList.toggle('gp-dark',dark);d.classList.toggle('gp-light',!dark);}catch(e){}})();`;
}

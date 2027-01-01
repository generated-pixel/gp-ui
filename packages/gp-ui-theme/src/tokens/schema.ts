/**
 * Canonical Design Token Contract for gp-ui v1.3.0+
 * Single source of truth shared between @generatedpixel/gp-ui-theme, @generatedpixel/gp-css, and @generatedpixel/gp-ui.
 */

export const GP_CASCADE_LAYERS = [
  'gp.reset',
  'gp.tokens',
  'gp.compat',
  'gp.theme',
  'gp.components',
  'gp.utilities'
] as const;

export type GpCascadeLayer = (typeof GP_CASCADE_LAYERS)[number];

export const GP_LAYER_DECLARATION = `@layer ${GP_CASCADE_LAYERS.join(', ')};`;

export type GpThemeCategory = 'core' | 'extended' | 'custom';

/**
 * A light/dark pair of CSS color values (oklch, hex, rgb, hsl, etc.).
 * Compiled into CSS `light-dark(<light>, <dark>)` so scoped `color-scheme` works natively.
 */
export interface GpLightDarkPair {
  light: string;
  dark: string;
}

/**
 * Minimal, delta-only palette for a v1.3.0 theme.
 * Hover, active, subtle, border, and elevation states are automatically derived in CSS via `color-mix(in oklch, ...)`.
 */
export interface GpDeltaPalette {
  primary: GpLightDarkPair;
  primaryText?: GpLightDarkPair;
  secondary?: GpLightDarkPair;
  secondaryText?: GpLightDarkPair;
  bg: GpLightDarkPair;
  surface: GpLightDarkPair;
  surfaceRaised?: GpLightDarkPair;
  surfaceOverlay?: GpLightDarkPair;
  text: GpLightDarkPair;
  textSecondary?: GpLightDarkPair;
  textMuted?: GpLightDarkPair;
  border?: GpLightDarkPair;
  contrast?: GpLightDarkPair;
  contrastText?: GpLightDarkPair;
  success?: GpLightDarkPair;
  warning?: GpLightDarkPair;
  danger?: GpLightDarkPair;
  info?: GpLightDarkPair;
}

export interface GpDeltaShadows {
  /** Shadow string — use `light-dark(<lightColor>, <darkColor>)` only on the color component. */
  sm?: string;
  md?: string;
  lg?: string;
  xl?: string;
}

export interface GpDeltaRadius {
  xs?: string;
  sm?: string;
  md?: string;
  lg?: string;
  xl?: string;
  full?: string;
}

/**
 * v1.3.0 Delta Theme Definition.
 * Only specifies the tokens that differ from `base.css`, compiling down to ~1-2 KB of CSS.
 */
export interface GpDeltaThemeDefinition {
  id: string;
  name: string;
  description: string;
  category: GpThemeCategory;
  palette: GpDeltaPalette;
  radius?: GpDeltaRadius;
  shadows?: GpDeltaShadows;
  fontFamily?: {
    sans?: string;
    mono?: string;
    heading?: string;
  };
  /** Optional custom CSS variable overrides (e.g. `--gp-primary-border`, `--gp-focus-ring`). */
  customVars?: Record<string, string | GpLightDarkPair>;
  /** Optional theme-specific backdrop/surface CSS rules scoped inside `@layer gp.theme`. */
  extraCss?: string;
}

/**
 * Canonical Token Manifest shared with `@generatedpixel/gp-css` v2.
 * Eliminates duplicate token tables across packages.
 */
export interface GpCanonicalTokenManifest {
  layers: readonly GpCascadeLayer[];
  colors: Record<string, string>;
  spacing: Record<string, string>;
  radius: Record<string, string>;
  fontSize: Record<string, string>;
  fontFamily: Record<string, string>;
  shadows: Record<string, string>;
  zIndex: Record<string, string>;
  breakpoints: Record<string, string>;
  containers: Record<string, string>;
  motion: {
    duration: Record<string, string>;
    easing: Record<string, string>;
  };
}

export const GP_CANONICAL_TOKENS: GpCanonicalTokenManifest = {
  layers: GP_CASCADE_LAYERS,
  colors: {
    primary: 'var(--gp-color-primary)',
    'primary-text': 'var(--gp-color-primary-text)',
    'primary-hover': 'var(--gp-color-primary-hover)',
    'primary-active': 'var(--gp-color-primary-active)',
    'primary-subtle': 'var(--gp-color-primary-subtle)',
    'primary-border': 'var(--gp-color-primary-border)',
    secondary: 'var(--gp-color-secondary)',
    'secondary-text': 'var(--gp-color-secondary-text)',
    'secondary-hover': 'var(--gp-color-secondary-hover)',
    'secondary-subtle': 'var(--gp-color-secondary-subtle)',
    bg: 'var(--gp-color-bg)',
    surface: 'var(--gp-color-surface)',
    'surface-raised': 'var(--gp-color-surface-raised)',
    'surface-overlay': 'var(--gp-color-surface-overlay)',
    'surface-hover': 'var(--gp-color-surface-hover)',
    'surface-active': 'var(--gp-color-surface-active)',
    border: 'var(--gp-color-border)',
    divider: 'var(--gp-color-divider)',
    text: 'var(--gp-color-text)',
    'text-secondary': 'var(--gp-color-text-secondary)',
    'text-muted': 'var(--gp-color-text-muted)',
    contrast: 'var(--gp-color-contrast)',
    'contrast-text': 'var(--gp-color-contrast-text)',
    success: 'var(--gp-color-success)',
    'success-subtle': 'var(--gp-color-success-subtle)',
    warning: 'var(--gp-color-warning)',
    'warning-subtle': 'var(--gp-color-warning-subtle)',
    danger: 'var(--gp-color-danger)',
    'danger-subtle': 'var(--gp-color-danger-subtle)',
    info: 'var(--gp-color-info)',
    'info-subtle': 'var(--gp-color-info-subtle)',
    white: '#ffffff',
    black: '#000000',
    transparent: 'transparent',
    current: 'currentColor'
  },
  spacing: {
    '0': '0px',
    px: '1px',
    '0.5': '0.125rem',
    '1': '0.25rem',
    '1.5': '0.375rem',
    '2': '0.5rem',
    '2.5': '0.625rem',
    '3': '0.75rem',
    '3.5': '0.875rem',
    '4': '1rem',
    '5': '1.25rem',
    '6': '1.5rem',
    '7': '1.75rem',
    '8': '2rem',
    '9': '2.25rem',
    '10': '2.5rem',
    '11': '2.75rem',
    '12': '3rem',
    '14': '3.5rem',
    '16': '4rem',
    '20': '5rem',
    '24': '6rem',
    '28': '7rem',
    '32': '8rem',
    '36': '9rem',
    '40': '10rem',
    '48': '12rem',
    '56': '14rem',
    '64': '16rem',
    '72': '18rem',
    '80': '20rem',
    '96': '24rem'
  },
  radius: {
    none: '0px',
    xs: 'var(--gp-radius-xs)',
    sm: 'var(--gp-radius-sm)',
    DEFAULT: 'var(--gp-radius-md)',
    md: 'var(--gp-radius-md)',
    lg: 'var(--gp-radius-lg)',
    xl: 'var(--gp-radius-xl)',
    '2xl': '1rem',
    '3xl': '1.5rem',
    full: 'var(--gp-radius-full)'
  },
  fontSize: {
    xs: 'var(--gp-text-xs)',
    sm: 'var(--gp-text-sm)',
    base: 'var(--gp-text-base)',
    lg: 'var(--gp-text-lg)',
    xl: 'var(--gp-text-xl)',
    '2xl': 'var(--gp-text-2xl)',
    '3xl': 'var(--gp-text-3xl)',
    '4xl': 'var(--gp-text-4xl)'
  },
  fontFamily: {
    sans: 'var(--gp-font-sans)',
    mono: 'var(--gp-font-mono)',
    heading: 'var(--gp-font-heading)'
  },
  shadows: {
    none: 'none',
    sm: 'var(--gp-shadow-sm)',
    DEFAULT: 'var(--gp-shadow-sm)',
    md: 'var(--gp-shadow-md)',
    lg: 'var(--gp-shadow-lg)',
    xl: 'var(--gp-shadow-xl)'
  },
  zIndex: {
    '0': '0',
    '10': '10',
    '20': '20',
    '30': '30',
    '40': '40',
    '50': '50',
    dropdown: 'var(--gp-z-dropdown)',
    sticky: 'var(--gp-z-sticky)',
    overlay: 'var(--gp-z-overlay)',
    modal: 'var(--gp-z-modal)',
    popover: 'var(--gp-z-popover)',
    toast: 'var(--gp-z-toast)',
    tooltip: 'var(--gp-z-tooltip)'
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px'
  },
  containers: {
    '@xs': '20rem',
    '@sm': '24rem',
    '@md': '28rem',
    '@lg': '32rem',
    '@xl': '36rem',
    '@2xl': '42rem'
  },
  motion: {
    duration: {
      instant: 'var(--gp-duration-instant)',
      fast: 'var(--gp-duration-fast)',
      normal: 'var(--gp-duration-normal)',
      slow: 'var(--gp-duration-slow)'
    },
    easing: {
      standard: 'var(--gp-ease-standard)',
      spring: 'var(--gp-ease-spring)'
    }
  }
};

/**
 * @generatedpixel/gp-ui-theme v1.3.0 — Curated Core Themes (Delta Format)
 * Each core theme compiles to ~1–2 KB of CSS using native `light-dark()` and `color-mix()`.
 */
import { GpDeltaThemeDefinition } from './schema';

export const defaultDeltaTheme: GpDeltaThemeDefinition = {
  id: 'default',
  name: 'Default (Indigo)',
  description: 'Crisp, modern Indigo design system theme with balanced light and dark contrast.',
  category: 'core',
  palette: {
    primary: { light: '#4f46e5', dark: '#818cf8' },
    primaryText: { light: '#ffffff', dark: '#0f172a' },
    secondary: { light: '#0ea5e9', dark: '#38bdf8' },
    secondaryText: { light: '#ffffff', dark: '#082f49' },
    bg: { light: '#f8fafc', dark: '#0b0f19' },
    surface: { light: '#ffffff', dark: '#151c2c' },
    surfaceRaised: { light: '#f1f5f9', dark: '#111827' },
    surfaceOverlay: { light: '#ffffff', dark: '#1e293b' },
    text: { light: '#1e293b', dark: '#f8fafc' },
    textSecondary: { light: '#475569', dark: '#cbd5e1' },
    textMuted: { light: '#64748b', dark: '#94a3b8' },
    border: { light: '#e2e8f0', dark: '#2a3548' },
    contrast: { light: '#0f172a', dark: '#f8fafc' },
    contrastText: { light: '#ffffff', dark: '#0f172a' }
  }
};

export const prismDeltaTheme: GpDeltaThemeDefinition = {
  id: 'prism',
  name: 'Prism (GP Spectrum)',
  description:
    'Signature Generated Pixel Pride-spectrum palette with midnight slate, warm amber gold, and luminous teal.',
  category: 'core',
  palette: {
    primary: { light: '#c27803', dark: '#f5b74f' },
    primaryText: { light: '#ffffff', dark: '#070913' },
    secondary: { light: '#0d9488', dark: '#2dd4bf' },
    secondaryText: { light: '#ffffff', dark: '#070913' },
    bg: { light: '#f6f7fb', dark: '#070913' },
    surface: { light: '#ffffff', dark: '#11162e' },
    surfaceRaised: { light: '#eef1fa', dark: '#0d1124' },
    surfaceOverlay: { light: '#ffffff', dark: '#161c3a' },
    text: { light: '#111428', dark: '#f8f8fc' },
    textSecondary: { light: '#334155', dark: '#cbd5e1' },
    textMuted: { light: '#64748b', dark: '#94a3b8' },
    border: { light: 'rgba(15, 23, 42, 0.12)', dark: 'rgba(255, 255, 255, 0.12)' },
    contrast: { light: '#111428', dark: '#f8f8fc' },
    contrastText: { light: '#ffffff', dark: '#070913' }
  },
  radius: {
    sm: '4px',
    md: '8px',
    lg: '14px'
  },
  extraCss: `[data-gp-theme='prism'] body {
  background-image:
    radial-gradient(circle at 14% 18%, color-mix(in oklch, var(--gp-color-primary) 11%, transparent) 0%, transparent 44%),
    radial-gradient(circle at 86% 16%, color-mix(in oklch, var(--gp-color-secondary) 11%, transparent) 0%, transparent 44%);
  background-attachment: fixed;
}`
};

export const prideDeltaTheme: GpDeltaThemeDefinition = {
  id: 'pride',
  name: 'Pride (LGBTQ+)',
  description:
    'Radiant LGBTQ+ and Transgender Pride palette used across Generated Pixel sites — electric orchid, trans blue, and trans pink.',
  category: 'core',
  palette: {
    primary: { light: '#9333ea', dark: '#5bcefa' },
    primaryText: { light: '#ffffff', dark: '#140d24' },
    secondary: { light: '#5bcefa', dark: '#f5a9b8' },
    secondaryText: { light: '#140d24', dark: '#140d24' },
    bg: { light: '#fff8fc', dark: '#140d24' },
    surface: { light: '#ffffff', dark: '#1e1436' },
    surfaceRaised: { light: '#fdf2ff', dark: '#1e1436' },
    surfaceOverlay: { light: '#ffffff', dark: '#291b4a' },
    text: { light: '#22103a', dark: '#ffffff' },
    textSecondary: { light: '#523873', dark: '#f2d9ff' },
    textMuted: { light: '#78589e', dark: '#7dd3fc' },
    border: { light: '#e2c5f0', dark: 'rgba(245, 169, 184, 0.45)' },
    contrast: { light: '#22103a', dark: '#ffffff' },
    contrastText: { light: '#ffffff', dark: '#140d24' }
  },
  radius: {
    sm: '4px',
    md: '8px',
    lg: '12px'
  },
  shadows: {
    sm: { light: '3px 3px 0 rgba(91, 206, 250, 0.55)', dark: '3px 3px 0 rgba(91, 206, 250, 0.55)' },
    md: { light: '5px 5px 0 rgba(244, 114, 182, 0.5)', dark: '5px 5px 0 rgba(244, 114, 182, 0.55)' },
    lg: { light: '7px 7px 0 rgba(168, 85, 247, 0.45)', dark: '7px 7px 0 rgba(192, 132, 252, 0.55)' }
  },
  customVars: {
    '--gp-color-primary-border': { light: '#ec4899', dark: '#f5a9b8' }
  },
  extraCss: `[data-gp-theme='pride'] body {
  background-image:
    radial-gradient(circle at 12% 16%, rgba(91, 206, 250, 0.15) 0%, transparent 45%),
    radial-gradient(circle at 86% 14%, rgba(245, 169, 184, 0.16) 0%, transparent 44%),
    radial-gradient(circle at 50% 90%, rgba(168, 85, 247, 0.14) 0%, transparent 48%);
  background-attachment: fixed;
}`
};

export const obsidianDeltaTheme: GpDeltaThemeDefinition = {
  id: 'obsidian',
  name: 'Obsidian (Crisp Monochrome)',
  description:
    'High-craft minimalist monochrome palette with razor-sharp contrast and subtle violet-indigo accents.',
  category: 'core',
  palette: {
    primary: { light: '#18181b', dark: '#a78bfa' },
    primaryText: { light: '#ffffff', dark: '#09090b' },
    secondary: { light: '#52525b', dark: '#a1a1aa' },
    secondaryText: { light: '#ffffff', dark: '#09090b' },
    bg: { light: '#fafafa', dark: '#09090b' },
    surface: { light: '#ffffff', dark: '#18181b' },
    surfaceRaised: { light: '#f4f4f5', dark: '#121215' },
    surfaceOverlay: { light: '#ffffff', dark: '#27272a' },
    text: { light: '#09090b', dark: '#fafafa' },
    textSecondary: { light: '#52525b', dark: '#a1a1aa' },
    textMuted: { light: '#71717a', dark: '#71717a' },
    border: { light: '#e4e4e7', dark: '#27272a' },
    contrast: { light: '#09090b', dark: '#fafafa' },
    contrastText: { light: '#ffffff', dark: '#09090b' }
  },
  radius: {
    xs: '3px',
    sm: '5px',
    md: '6px',
    lg: '10px',
    xl: '14px'
  }
};

export const highContrastDeltaTheme: GpDeltaThemeDefinition = {
  id: 'high-contrast',
  name: 'High Contrast (WCAG AAA)',
  description:
    'Maximum accessibility contrast theme meeting WCAG AAA guidelines in both light and dark modes.',
  category: 'core',
  palette: {
    primary: { light: '#0000cc', dark: '#ffff00' },
    primaryText: { light: '#ffffff', dark: '#000000' },
    secondary: { light: '#005a32', dark: '#00ffff' },
    secondaryText: { light: '#ffffff', dark: '#000000' },
    bg: { light: '#ffffff', dark: '#000000' },
    surface: { light: '#ffffff', dark: '#0a0a0a' },
    surfaceRaised: { light: '#f5f5f5', dark: '#141414' },
    surfaceOverlay: { light: '#ffffff', dark: '#1a1a1a' },
    text: { light: '#000000', dark: '#ffffff' },
    textSecondary: { light: '#1a1a1a', dark: '#f0f0f0' },
    textMuted: { light: '#333333', dark: '#d4d4d4' },
    border: { light: '#000000', dark: '#ffffff' },
    contrast: { light: '#000000', dark: '#ffffff' },
    contrastText: { light: '#ffffff', dark: '#000000' }
  },
  customVars: {
    '--gp-focus-ring': { light: '0 0 0 3px #0000cc', dark: '0 0 0 3px #ffff00' }
  }
};

export const coreDeltaThemes: GpDeltaThemeDefinition[] = [
  defaultDeltaTheme,
  prismDeltaTheme,
  prideDeltaTheme,
  obsidianDeltaTheme,
  highContrastDeltaTheme
];

/**
 * @file oklch.ts
 * Zero-dependency OKLCH perceptual color space math and seed-to-theme generator for gp-ui-theme.
 * Uses Bjorn Ottosson's OKLab/OKLCH matrices for perceptually uniform light/dark ramps and WCAG-checked contrast.
 */

import { GpColorScale, GpThemeDefinition } from './types';
import { baseTheme } from './base-theme';
import { extendTheme } from './compiler';
import { getContrastRatio, hexToRgb01 } from './contrast';

export interface OklchColor {
  /** Perceptual lightness in [0, 1] */
  l: number;
  /** Chroma (colorfulness) >= 0 (typically 0..0.37) */
  c: number;
  /** Hue angle in degrees [0, 360) */
  h: number;
}

export type GpRadiusPreset = 'sharp' | 'rounded' | 'pill';

export interface GpSeedThemeOptions {
  id: string;
  name: string;
  seedColor: string;
  description?: string;
  author?: string;
  /** Neutral surface tint intensity (0 = pure neutral gray, 0.015 = subtle brand tint, 0.03 = rich tint). Default: 0.012 */
  neutralTint?: number;
  /** Border radius personality preset. Default: 'rounded' */
  radiusPreset?: GpRadiusPreset;
}

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
  const clamped = Math.max(0, Math.min(1, c));
  return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
}

/**
 * Convert a hex color string to OKLCH coordinates.
 */
export function hexToOklch(hex: string): OklchColor {
  const [sr, sg, sb] = hexToRgb01(hex);
  const r = srgbToLinear(sr);
  const g = srgbToLinear(sg);
  const b = srgbToLinear(sb);

  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bOk = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.sqrt(a * a + bOk * bOk);
  let H = (Math.atan2(bOk, a) * 180) / Math.PI;
  if (H < 0) {
    H += 360;
  }

  return {
    l: Math.max(0, Math.min(1, L)),
    c: C,
    h: C < 1e-5 ? 0 : H
  };
}

function oklchToLinearRgb(l: number, c: number, hDeg: number): [number, number, number] {
  const hRad = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(hRad);
  const b = c * Math.sin(hRad);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;

  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;

  const r = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const bl = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

  return [r, g, bl];
}

function isInSrgbGamut(r: number, g: number, b: number): boolean {
  const eps = 0.0005;
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps;
}

/**
 * Convert an OKLCH color to a gamut-mapped sRGB hex string.
 * Reduces chroma via binary search when out of sRGB gamut so lightness and hue stay perceptually faithful.
 */
export function oklchToHex(color: OklchColor): string {
  const l = Math.max(0, Math.min(1, color.l));
  const h = ((color.h % 360) + 360) % 360;
  let c = Math.max(0, color.c);

  let [r, g, b] = oklchToLinearRgb(l, c, h);
  if (!isInSrgbGamut(r, g, b) && c > 0) {
    let low = 0;
    let high = c;
    for (let i = 0; i < 16; i++) {
      const mid = (low + high) / 2;
      const [mr, mg, mb] = oklchToLinearRgb(l, mid, h);
      if (isInSrgbGamut(mr, mg, mb)) {
        low = mid;
      } else {
        high = mid;
      }
    }
    [r, g, b] = oklchToLinearRgb(l, low, h);
  }

  const toHex = (val: number) => {
    const byte = Math.round(linearToSrgb(val) * 255);
    return Math.max(0, Math.min(255, byte)).toString(16).padStart(2, '0');
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Generate a perceptually uniform 11-step (50–950) color scale from any seed hex color using OKLCH.
 */
export function generateOklchScale(seedHex: string): GpColorScale {
  const { c, h } = hexToOklch(seedHex);
  const peakChroma = Math.min(Math.max(c, 0.02), 0.28);

  return {
    50: oklchToHex({ l: 0.975, c: peakChroma * 0.14, h }),
    100: oklchToHex({ l: 0.935, c: peakChroma * 0.28, h }),
    200: oklchToHex({ l: 0.87, c: peakChroma * 0.48, h }),
    300: oklchToHex({ l: 0.78, c: peakChroma * 0.72, h }),
    400: oklchToHex({ l: 0.68, c: peakChroma * 0.92, h }),
    500: oklchToHex({ l: 0.59, c: peakChroma, h }),
    600: oklchToHex({ l: 0.51, c: peakChroma * 0.96, h }),
    700: oklchToHex({ l: 0.43, c: peakChroma * 0.86, h }),
    800: oklchToHex({ l: 0.35, c: peakChroma * 0.72, h }),
    900: oklchToHex({ l: 0.27, c: peakChroma * 0.55, h }),
    950: oklchToHex({ l: 0.19, c: peakChroma * 0.4, h })
  };
}

/**
 * Pick the highest-contrast accessible foreground color (#ffffff or #09090b) against a given background hex.
 */
export function pickAccessibleForeground(backgroundHex: string): '#ffffff' | '#09090b' {
  const whiteRatio = getContrastRatio('#ffffff', backgroundHex);
  const darkRatio = getContrastRatio('#09090b', backgroundHex);
  return whiteRatio >= darkRatio ? '#ffffff' : '#09090b';
}

function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb01(hex);
  return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${alpha})`;
}

/**
 * Generate a complete Light + Dark GpThemeDefinition from a single brand seed color using OKLCH.
 */
export function createThemeFromSeed(options: GpSeedThemeOptions): GpThemeDefinition {
  const scale = generateOklchScale(options.seedColor);
  const { h } = hexToOklch(options.seedColor);
  const neutralC = options.neutralTint ?? 0.012;

  const lightPrimary = scale[600];
  const darkPrimary = scale[400];

  const radiusOverrides =
    options.radiusPreset === 'sharp'
      ? { none: '0px', xs: '1px', sm: '2px', base: '4px', md: '6px', lg: '8px', xl: '10px', full: '9999px' }
      : options.radiusPreset === 'pill'
        ? { none: '0px', xs: '4px', sm: '8px', base: '12px', md: '16px', lg: '20px', xl: '24px', full: '9999px' }
        : undefined;

  return extendTheme(
    {
      id: options.id,
      name: options.name,
      description: options.description || `OKLCH theme generated from seed ${options.seedColor}`,
      author: options.author,
      primitives: radiusOverrides ? { borderRadius: radiusOverrides } : undefined,
      light: {
        semantic: {
          primaryScale: scale,
          primary: {
            main: lightPrimary,
            text: pickAccessibleForeground(lightPrimary),
            hover: scale[700],
            active: scale[800],
            light: scale[50],
            border: scale[200]
          },
          surfaces: {
            ground: oklchToHex({ l: 0.985, c: neutralC * 0.5, h }),
            section: oklchToHex({ l: 0.96, c: neutralC * 0.75, h }),
            card: '#ffffff',
            overlay: '#ffffff',
            hover: oklchToHex({ l: 0.945, c: neutralC, h }),
            active: oklchToHex({ l: 0.91, c: neutralC * 1.2, h }),
            border: oklchToHex({ l: 0.88, c: neutralC * 1.1, h }),
            divider: oklchToHex({ l: 0.92, c: neutralC * 0.8, h })
          },
          text: {
            primary: oklchToHex({ l: 0.18, c: neutralC * 1.2, h }),
            secondary: oklchToHex({ l: 0.42, c: neutralC * 1.1, h }),
            muted: oklchToHex({ l: 0.56, c: neutralC, h }),
            disabled: oklchToHex({ l: 0.74, c: neutralC * 0.6, h })
          },
          focus: {
            ring: `0 0 0 3px ${hexToRgba(lightPrimary, 0.28)}`,
            ringDanger: '0 0 0 3px rgba(225, 29, 72, 0.28)'
          },
          mask: {
            bg: 'rgba(9, 9, 11, 0.48)'
          }
        }
      },
      dark: {
        semantic: {
          primaryScale: {
            50: scale[950],
            100: scale[900],
            200: scale[800],
            300: scale[700],
            400: scale[600],
            500: scale[500],
            600: scale[400],
            700: scale[300],
            800: scale[200],
            900: scale[100],
            950: scale[50]
          },
          primary: {
            main: darkPrimary,
            text: pickAccessibleForeground(darkPrimary),
            hover: scale[300],
            active: scale[200],
            light: hexToRgba(darkPrimary, 0.16),
            border: hexToRgba(darkPrimary, 0.38)
          },
          surfaces: {
            ground: oklchToHex({ l: 0.14, c: neutralC * 0.9, h }),
            section: oklchToHex({ l: 0.175, c: neutralC, h }),
            card: oklchToHex({ l: 0.21, c: neutralC * 1.1, h }),
            overlay: oklchToHex({ l: 0.235, c: neutralC * 1.1, h }),
            hover: oklchToHex({ l: 0.265, c: neutralC * 1.2, h }),
            active: oklchToHex({ l: 0.31, c: neutralC * 1.3, h }),
            border: oklchToHex({ l: 0.3, c: neutralC * 1.1, h }),
            divider: oklchToHex({ l: 0.25, c: neutralC, h })
          },
          text: {
            primary: oklchToHex({ l: 0.96, c: neutralC * 0.4, h }),
            secondary: oklchToHex({ l: 0.78, c: neutralC * 0.8, h }),
            muted: oklchToHex({ l: 0.62, c: neutralC * 0.8, h }),
            disabled: oklchToHex({ l: 0.45, c: neutralC * 0.5, h })
          },
          focus: {
            ring: `0 0 0 3px ${hexToRgba(darkPrimary, 0.35)}`,
            ringDanger: '0 0 0 3px rgba(251, 113, 133, 0.35)'
          },
          mask: {
            bg: 'rgba(2, 6, 23, 0.78)'
          }
        }
      }
    },
    baseTheme
  );
}

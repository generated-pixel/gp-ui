import {
  hexToOklch,
  oklchToHex,
  generateOklchScale,
  createThemeFromSeed,
  pickAccessibleForeground
} from './oklch';
import { getContrastRatio } from './contrast';

describe('OKLCH Perceptual Color & Seed Theme Engine', () => {
  it('round-trips hex -> OKLCH -> hex accurately for standard colors', () => {
    const indigo = '#4f46e5';
    const oklch = hexToOklch(indigo);
    expect(oklch.l).toBeGreaterThan(0.45);
    expect(oklch.l).toBeLessThan(0.6);
    expect(oklch.c).toBeGreaterThan(0.15);

    const roundTripped = oklchToHex(oklch);
    expect(roundTripped).toMatch(/^#[0-9a-f]{6}$/);
    // Visually identical (contrast ratio ~1:1)
    expect(getContrastRatio(indigo, roundTripped)).toBeLessThan(1.05);
  });

  it('generates a monotonically darkening 50-950 perceptual scale', () => {
    const scale = generateOklchScale('#0ea5e9');
    const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

    let prevL = 1.1;
    for (const step of steps) {
      const hex = scale[step];
      expect(hex).toMatch(/^#[0-9a-f]{6}$/);
      const { l } = hexToOklch(hex);
      expect(l).toBeLessThan(prevL);
      prevL = l;
    }
  });

  it('picks accessible foreground colors with >= 4.5:1 contrast', () => {
    expect(pickAccessibleForeground('#1e1b4b')).toBe('#ffffff');
    expect(pickAccessibleForeground('#fef08a')).toBe('#09090b');
  });

  it('creates a complete Light + Dark theme from a single seed color', () => {
    const theme = createThemeFromSeed({
      id: 'brand-teal',
      name: 'Brand Teal',
      seedColor: '#0d9488',
      radiusPreset: 'sharp'
    });

    expect(theme.id).toBe('brand-teal');
    expect(theme.primitives.borderRadius.base).toBe('4px');
    expect(theme.light.semantic.primary.main).toMatch(/^#[0-9a-f]{6}$/);
    expect(theme.dark.semantic.primary.main).toMatch(/^#[0-9a-f]{6}$/);

    // Verify primary text meets WCAG AA contrast on both light and dark primary buttons
    expect(
      getContrastRatio(theme.light.semantic.primary.text, theme.light.semantic.primary.main)
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      getContrastRatio(theme.dark.semantic.primary.text, theme.dark.semantic.primary.main)
    ).toBeGreaterThanOrEqual(4.5);
  });
});

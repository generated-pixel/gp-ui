/**
 * @generatedpixel/gp-ui-theme v1.3.0 — Delta CSS Compiler
 * Compiles compact `GpDeltaThemeDefinition` objects into ~1–2 KB CSS stylesheets
 * using native `light-dark()`, `color-mix()`, and `@layer gp.theme`.
 */
import {
  GP_LAYER_DECLARATION,
  GpDeltaThemeDefinition,
  GpLightDarkPair,
  GpThemeCategory
} from './schema';
import { GpThemeDefinition } from './types';
import { createThemeFromSeed, GpSeedThemeOptions } from './oklch';

export interface GpDeltaCompileOptions {
  /** Include the `@layer gp.reset, ...;` order declaration header. Defaults to true. */
  includeLayerDeclaration?: boolean;
  /** Wrap rules in `@layer gp.theme { ... }`. Defaults to true. */
  useLayer?: boolean;
  /** Emit legacy 1.2.0 `--gp-*` aliases inline inside the theme block for standalone use without compat.css. Defaults to false. */
  inlineCompatAliases?: boolean;
}

function formatColorValue(value: string | GpLightDarkPair): string {
  if (typeof value === 'string') {
    return value;
  }
  if (value.light === value.dark) {
    return value.light;
  }
  return `light-dark(${value.light}, ${value.dark})`;
}

/**
 * Compiles a v1.3.0 `GpDeltaThemeDefinition` into a minimal, delta-only CSS stylesheet (~1–2 KB).
 */
export function deltaThemeToCss(
  theme: GpDeltaThemeDefinition,
  options: GpDeltaCompileOptions = {}
): string {
  const {
    includeLayerDeclaration = true,
    useLayer = true,
    inlineCompatAliases = false
  } = options;

  const decls: string[] = [];
  const p = theme.palette;

  const add = (prop: string, val?: string | GpLightDarkPair) => {
    if (val !== undefined) {
      decls.push(`  ${prop}: ${formatColorValue(val)};`);
    }
  };

  // Core palette overrides
  add('--gp-color-primary', p.primary);
  add('--gp-color-primary-text', p.primaryText);
  add('--gp-color-secondary', p.secondary);
  add('--gp-color-secondary-text', p.secondaryText);
  add('--gp-color-bg', p.bg);
  add('--gp-color-surface', p.surface);
  add('--gp-color-surface-raised', p.surfaceRaised);
  add('--gp-color-surface-overlay', p.surfaceOverlay);
  add('--gp-color-text', p.text);
  add('--gp-color-text-secondary', p.textSecondary);
  add('--gp-color-text-muted', p.textMuted);
  add('--gp-color-border', p.border);
  add('--gp-color-contrast', p.contrast);
  add('--gp-color-contrast-text', p.contrastText);
  add('--gp-color-success', p.success);
  add('--gp-color-warning', p.warning);
  add('--gp-color-danger', p.danger);
  add('--gp-color-info', p.info);

  // Optional radius overrides
  if (theme.radius) {
    add('--gp-radius-xs', theme.radius.xs);
    add('--gp-radius-sm', theme.radius.sm);
    add('--gp-radius-md', theme.radius.md);
    add('--gp-radius-lg', theme.radius.lg);
    add('--gp-radius-xl', theme.radius.xl);
    add('--gp-radius-full', theme.radius.full);
  }

  // Optional shadow overrides
  if (theme.shadows) {
    add('--gp-shadow-sm', theme.shadows.sm);
    add('--gp-shadow-md', theme.shadows.md);
    add('--gp-shadow-lg', theme.shadows.lg);
    add('--gp-shadow-xl', theme.shadows.xl);
  }

  // Optional font overrides
  if (theme.fontFamily) {
    add('--gp-font-sans', theme.fontFamily.sans);
    add('--gp-font-mono', theme.fontFamily.mono);
    add('--gp-font-heading', theme.fontFamily.heading);
  }

  // Optional custom variables
  if (theme.customVars) {
    for (const [key, val] of Object.entries(theme.customVars)) {
      const prop = key.startsWith('--') ? key : `--${key}`;
      add(prop, val);
    }
  }

  if (inlineCompatAliases) {
    decls.push('  --gp-primary: var(--gp-color-primary);');
    decls.push('  --gp-primary-text: var(--gp-color-primary-text);');
    decls.push('  --gp-surface-ground: var(--gp-color-bg);');
    decls.push('  --gp-surface-card: var(--gp-color-surface);');
    decls.push('  --gp-text-color: var(--gp-color-text);');
  }

  const selector =
    theme.id === 'default'
      ? ":root,\n:root[data-gp-theme='default'],\n[data-gp-theme='default']"
      : `:root[data-gp-theme='${theme.id}'],\n[data-gp-theme='${theme.id}']`;

  const ruleBody = `${selector} {\n${decls.join('\n')}\n}`;
  const fullBlock = theme.extraCss ? `${ruleBody}\n\n${theme.extraCss.trim()}` : ruleBody;

  const lines: string[] = [
    `/* @generatedpixel/gp-ui-theme — ${theme.name} (${theme.id}) [delta CSS] */`
  ];

  if (includeLayerDeclaration) {
    lines.push(GP_LAYER_DECLARATION);
  }

  if (useLayer) {
    const indented = fullBlock
      .split('\n')
      .map((line) => (line.length > 0 ? `  ${line}` : ''))
      .join('\n');
    lines.push(`@layer gp.theme {\n${indented}\n}`);
  } else {
    lines.push(fullBlock);
  }

  return lines.join('\n') + '\n';
}

/**
 * Converts a legacy 1.2.0 `GpThemeDefinition` into a compact v1.3.0 `GpDeltaThemeDefinition`.
 */
export function deltaThemeFromLegacy(
  theme: GpThemeDefinition,
  category: GpThemeCategory = 'extended'
): GpDeltaThemeDefinition {
  const l = theme.light.semantic;
  const d = theme.dark.semantic;

  const delta: GpDeltaThemeDefinition = {
    id: theme.id,
    name: theme.name,
    description: theme.description,
    category,
    palette: {
      primary: { light: l.primary.main, dark: d.primary.main },
      primaryText: { light: l.primary.text, dark: d.primary.text },
      secondary: { light: l.secondary.main, dark: d.secondary.main },
      secondaryText: { light: l.secondary.text, dark: d.secondary.text },
      bg: { light: l.surfaces.ground, dark: d.surfaces.ground },
      surface: { light: l.surfaces.card, dark: d.surfaces.card },
      surfaceRaised: { light: l.surfaces.section, dark: d.surfaces.section },
      surfaceOverlay: { light: l.surfaces.overlay, dark: d.surfaces.overlay },
      text: { light: l.text.primary, dark: d.text.primary },
      textSecondary: { light: l.text.secondary, dark: d.text.secondary },
      textMuted: { light: l.text.muted, dark: d.text.muted },
      border: { light: l.surfaces.border, dark: d.surfaces.border },
      contrast: { light: l.contrast.main, dark: d.contrast.main },
      contrastText: { light: l.contrast.text, dark: d.contrast.text }
    }
  };

  if (theme.primitives?.borderRadius?.base) {
    delta.radius = {
      sm: theme.primitives.borderRadius.sm,
      md: theme.primitives.borderRadius.base,
      lg: theme.primitives.borderRadius.lg
    };
  }

  return delta;
}

/**
 * Generates a compact v1.3.0 delta theme from a single OKLCH/hex seed color.
 */
export function createDeltaSeedTheme(options: GpSeedThemeOptions): GpDeltaThemeDefinition {
  const full = createThemeFromSeed(options);
  return deltaThemeFromLegacy(full, 'custom');
}

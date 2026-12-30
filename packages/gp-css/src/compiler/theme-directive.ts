/**
 * @generatedpixel/gp-css v1.3.0 — CSS-First `@theme` Directive Parser
 * Allows defining custom colors, spacing, radii, shadows, fonts, and breakpoints directly in CSS:
 *
 *   @theme {
 *     --color-brand: oklch(0.62 0.22 295);
 *     --spacing-card: 1.75rem;
 *     --radius-pill: 9999px;
 *   }
 */
import type { GpThemeTokens } from '../tokens/default-tokens.js';

export interface ThemeDirectiveResult {
  /** Input CSS with `@theme { ... }` blocks replaced by compiled `:root` variable blocks. */
  css: string;
  /** Merged token dictionary containing all defaults + `@theme` overrides. */
  tokens: GpThemeTokens;
  /** Number of custom `@theme` declarations parsed. */
  parsedCount: number;
}

const SAFE_VALUE_RE = /^[^;{}<>]+$/;

function cloneTokens(base: GpThemeTokens): GpThemeTokens {
  return {
    ...base,
    colors: { ...base.colors },
    fontFamily: { ...base.fontFamily },
    fontSize: { ...base.fontSize },
    spacing: { ...base.spacing },
    borderRadius: { ...base.borderRadius },
    boxShadow: { ...base.boxShadow },
    backdropBlur: { ...base.backdropBlur },
    breakpoints: { ...base.breakpoints },
    gradients: { ...base.gradients },
    transitionDuration: { ...base.transitionDuration },
    zIndex: { ...base.zIndex },
    animations: { ...base.animations },
    transforms: {
      scale: { ...base.transforms.scale },
      rotate: { ...base.transforms.rotate }
    },
    ringWidth: { ...base.ringWidth }
  };
}

/**
 * Extracts all `@theme { ... }` blocks from CSS input, merges declared tokens into `baseTokens`,
 * and replaces the blocks with `:root` custom properties (wrapped in `@layer gp.tokens` when `useLayer` is true).
 */
export function extractThemeDirective(
  cssInput: string,
  baseTokens: GpThemeTokens,
  useLayer = false
): ThemeDirectiveResult {
  if (!cssInput.includes('@theme')) {
    return { css: cssInput, tokens: baseTokens, parsedCount: 0 };
  }

  const tokens = cloneTokens(baseTokens);
  let parsedCount = 0;

  const css = cssInput.replace(/@theme\s*\{([\s\S]*?)\}/g, (_match, body: string) => {
    const emittedVars: string[] = [];
    const declRe = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;
    let m: RegExpExecArray | null;

    while ((m = declRe.exec(body)) !== null) {
      const prop = m[1].trim();
      const value = m[2].trim();
      if (!value || !SAFE_VALUE_RE.test(value)) {
        continue;
      }

      parsedCount++;

      if (prop.startsWith('--color-')) {
        const key = prop.slice('--color-'.length);
        const cssVar = `--gp-color-${key}`;
        tokens.colors[key] = `var(${cssVar}, ${value})`;
        emittedVars.push(`  ${cssVar}: ${value};`);
      } else if (prop.startsWith('--spacing-')) {
        const key = prop.slice('--spacing-'.length);
        const cssVar = `--gp-space-${key}`;
        tokens.spacing[key] = `var(${cssVar}, ${value})`;
        emittedVars.push(`  ${cssVar}: ${value};`);
      } else if (prop.startsWith('--radius-')) {
        const key = prop.slice('--radius-'.length);
        const cssVar = `--gp-radius-${key}`;
        tokens.borderRadius[key] = `var(${cssVar}, ${value})`;
        emittedVars.push(`  ${cssVar}: ${value};`);
      } else if (prop.startsWith('--shadow-')) {
        const key = prop.slice('--shadow-'.length);
        const cssVar = `--gp-shadow-${key}`;
        tokens.boxShadow[key] = `var(${cssVar}, ${value})`;
        emittedVars.push(`  ${cssVar}: ${value};`);
      } else if (prop.startsWith('--font-')) {
        const key = prop.slice('--font-'.length);
        const cssVar = `--gp-font-${key}`;
        tokens.fontFamily[key] = `var(${cssVar}, ${value})`;
        emittedVars.push(`  ${cssVar}: ${value};`);
      } else if (prop.startsWith('--breakpoint-')) {
        const key = prop.slice('--breakpoint-'.length);
        tokens.breakpoints[key] = value;
      } else {
        emittedVars.push(`  ${prop}: ${value};`);
      }
    }

    if (emittedVars.length === 0) {
      return '';
    }

    const rootBlock = `:root {\n${emittedVars.join('\n')}\n}`;
    return useLayer ? `@layer gp.tokens {\n${rootBlock}\n}` : rootBlock;
  });

  return { css, tokens, parsedCount };
}

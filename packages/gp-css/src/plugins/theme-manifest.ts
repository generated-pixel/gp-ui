import { readFileSync } from 'node:fs';
import { definePlugin, type GpCssPlugin } from '../compiler/plugins.js';

export interface GpThemeManifestShape {
  version?: string;
  tokens?: Record<string, string>;
  colors?: Record<string, string>;
  spacing?: Record<string, string>;
  radius?: Record<string, string>;
}

const SKIP_COLOR_KEYS = new Set(['white', 'black', 'transparent', 'current', 'inherit']);
const SKIP_RADIUS_KEYS = new Set(['DEFAULT', 'none']);

/**
 * Creates a gp-css plugin that synchronizes semantic color, spacing, and radius tokens
 * from a @generatedpixel/gp-ui-theme tokens-manifest.json object or file path into the
 * compiler's tree-shakeable token registry (only used utilities are emitted).
 */
export function fromGpThemeManifest(manifestOrPath: string | GpThemeManifestShape): GpCssPlugin {
  let manifest: GpThemeManifestShape;
  if (typeof manifestOrPath === 'string') {
    manifest = JSON.parse(readFileSync(manifestOrPath, 'utf8')) as GpThemeManifestShape;
  } else {
    manifest = manifestOrPath;
  }

  return definePlugin((ctx) => {
    const tokens = manifest.tokens ?? {};
    const toSeg = (k: string) => k.replace(/[^a-zA-Z0-9_-]/g, '-');

    for (const [key, val] of Object.entries(manifest.colors ?? {})) {
      if (SKIP_COLOR_KEYS.has(key)) {
        continue;
      }
      ctx.tokens.colors[key] = val.startsWith('var(') ? val : `var(--gp-color-${toSeg(key)}, ${val})`;
    }

    for (const [tokenName, val] of Object.entries(tokens)) {
      if (tokenName.startsWith('--gp-color-')) {
        const key = tokenName.replace('--gp-color-', '');
        if (!SKIP_COLOR_KEYS.has(key)) {
          ctx.tokens.colors[key] = `var(${tokenName}, ${val})`;
        }
      }
    }

    for (const [key, val] of Object.entries(manifest.spacing ?? {})) {
      ctx.tokens.spacing[key] = val.startsWith('var(') ? val : `var(--gp-space-${toSeg(key)}, ${val})`;
    }

    for (const [key, val] of Object.entries(manifest.radius ?? {})) {
      if (SKIP_RADIUS_KEYS.has(key)) {
        continue;
      }
      ctx.tokens.borderRadius[key] = val.startsWith('var(') ? val : `var(--gp-radius-${toSeg(key)}, ${val})`;
    }
  });
}

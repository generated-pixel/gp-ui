/**
 * @generatedpixel/gp-css v1.3.0 — Zero-Dependency PostCSS Plugin
 * Works directly with Angular (`@angular/build:application`), Vite, and Webpack PostCSS pipelines.
 */
import path from 'node:path';
import { compile } from '../compiler/index.js';
import type { CompileConfig } from '../compiler/index.js';
import { GpCssFileCache } from '../compiler/file-cache.js';

export interface GpCssPostcssOptions extends Omit<CompileConfig, 'content' | 'inputCss'> {
  /** Directory roots or file paths to scan for utility class names. Defaults to `['src']`. */
  contentDirs?: string[];
  /** File extensions to scan. Defaults to `['.html', '.ts', '.tsx', '.jsx', '.vue', '.svelte']`. */
  extensions?: string[];
}

/**
 * PostCSS v8 compatible plugin factory for `@generatedpixel/gp-css` with incremental caching & watch dependencies.
 */
export function gpCssPostcssPlugin(options: GpCssPostcssOptions = {}) {
  const contentDirs = options.contentDirs ?? ['src'];
  const extensions = new Set(options.extensions ?? ['.html', '.ts', '.tsx', '.jsx', '.vue', '.svelte']);
  const cache = new GpCssFileCache();

  return {
    postcssPlugin: '@generatedpixel/gp-css',
    Once(
      root: { toString: () => string; removeAll: () => void; append: (css: unknown) => void },
      helpers: {
        parse?: (css: string) => unknown;
        result?: { opts?: { from?: string }; messages?: Array<Record<string, unknown>> };
      }
    ) {
      const sourceCss = root.toString();
      if (!sourceCss.includes('@gp-css') && !sourceCss.includes('@theme')) {
        return;
      }

      const { contents } = cache.collectFiles(contentDirs, extensions);
      if (Array.isArray(helpers?.result?.messages)) {
        for (const dir of contentDirs) {
          helpers.result.messages.push({
            type: 'dir-dependency',
            plugin: '@generatedpixel/gp-css',
            dir: path.resolve(dir),
            parent: helpers.result.opts?.from
          });
        }
      }

      const compiled = compile({
        ...options,
        inputCss: sourceCss,
        content: contents
      });

      if (typeof helpers?.parse === 'function') {
        root.removeAll();
        root.append(helpers.parse(compiled.css));
      }
    }
  };
}

gpCssPostcssPlugin.postcss = true;
export default gpCssPostcssPlugin;

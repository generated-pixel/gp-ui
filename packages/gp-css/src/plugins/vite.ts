/**
 * @generatedpixel/gp-css v1.3.0 — Zero-Dependency Vite Plugin
 * Transforms CSS files containing `@gp-css` or `@theme` directives with HMR support.
 */
import { compile } from '../compiler/index.js';
import type { CompileConfig } from '../compiler/index.js';
import { GpCssFileCache } from '../compiler/file-cache.js';

export interface GpCssViteOptions extends Omit<CompileConfig, 'content' | 'inputCss'> {
  /** Directory roots to scan for utility class names. Defaults to `['src']`. */
  contentDirs?: string[];
  /** File extensions to scan. Defaults to `['.html', '.ts', '.tsx', '.jsx', '.vue', '.svelte']`. */
  extensions?: string[];
}

/**
 * Vite plugin factory for `@generatedpixel/gp-css` with incremental caching and HMR watch invalidation.
 */
export function gpCssVitePlugin(options: GpCssViteOptions = {}) {
  const contentDirs = options.contentDirs ?? ['src'];
  const extensions = new Set(options.extensions ?? ['.html', '.ts', '.tsx', '.jsx', '.vue', '.svelte']);
  const cache = new GpCssFileCache();

  return {
    name: '@generatedpixel/gp-css',
    enforce: 'pre' as const,
    transform(this: { addWatchFile?: (id: string) => void }, code: string, id: string) {
      const cleanId = id.split('?')[0];
      if (!cleanId.endsWith('.css') && !cleanId.endsWith('.scss')) {
        return null;
      }
      if (!code.includes('@gp-css') && !code.includes('@theme')) {
        return null;
      }

      const { contents, filePaths } = cache.collectFiles(contentDirs, extensions);
      if (typeof this?.addWatchFile === 'function') {
        for (const fp of filePaths) {
          this.addWatchFile(fp);
        }
      }

      const compiled = compile({
        ...options,
        inputCss: code,
        content: contents
      });

      return {
        code: compiled.css,
        map: null
      };
    }
  };
}

export default gpCssVitePlugin;

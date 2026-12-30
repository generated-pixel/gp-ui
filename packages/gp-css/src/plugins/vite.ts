/**
 * @generatedpixel/gp-css v1.3.0 — Zero-Dependency Vite Plugin
 * Transforms CSS files containing `@gp-css` or `@theme` directives with HMR support.
 */
import fs from 'node:fs';
import path from 'node:path';
import { compile } from '../compiler/index.js';
import type { CompileConfig } from '../compiler/index.js';

export interface GpCssViteOptions extends Omit<CompileConfig, 'content' | 'inputCss'> {
  /** Directory roots to scan for utility class names. Defaults to `['src']`. */
  contentDirs?: string[];
  /** File extensions to scan. Defaults to `['.html', '.ts', '.tsx', '.jsx', '.vue', '.svelte']`. */
  extensions?: string[];
}

function scanDirectories(dirs: string[], extensions: Set<string>): string[] {
  const results: string[] = [];
  const walk = (target: string) => {
    if (!fs.existsSync(target)) {
      return;
    }
    const stat = fs.statSync(target);
    if (stat.isFile()) {
      if (extensions.has(path.extname(target))) {
        results.push(fs.readFileSync(target, 'utf8'));
      }
      return;
    }
    for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) {
        continue;
      }
      walk(path.join(target, entry.name));
    }
  };
  for (const dir of dirs) {
    walk(path.resolve(dir));
  }
  return results;
}

/**
 * Vite plugin factory for `@generatedpixel/gp-css`.
 */
export function gpCssVitePlugin(options: GpCssViteOptions = {}) {
  const contentDirs = options.contentDirs ?? ['src'];
  const extensions = new Set(options.extensions ?? ['.html', '.ts', '.tsx', '.jsx', '.vue', '.svelte']);

  return {
    name: '@generatedpixel/gp-css',
    enforce: 'pre' as const,
    transform(code: string, id: string) {
      if (!id.endsWith('.css') && !id.endsWith('.scss')) {
        return null;
      }
      if (!code.includes('@gp-css') && !code.includes('@theme')) {
        return null;
      }

      const content = scanDirectories(contentDirs, extensions);
      const compiled = compile({
        ...options,
        inputCss: code,
        content
      });

      return {
        code: compiled.css,
        map: null
      };
    }
  };
}

export default gpCssVitePlugin;

/**
 * @generatedpixel/gp-css v1.3.0 — Zero-Dependency PostCSS Plugin
 * Works directly with Angular (`@angular/build:application`), Vite, and Webpack PostCSS pipelines.
 */
import fs from 'node:fs';
import path from 'node:path';
import { compile } from '../compiler/index.js';
import type { CompileConfig } from '../compiler/index.js';

export interface GpCssPostcssOptions extends Omit<CompileConfig, 'content' | 'inputCss'> {
  /** Directory roots or file paths to scan for utility class names. Defaults to `['src']`. */
  contentDirs?: string[];
  /** File extensions to scan. Defaults to `['.html', '.ts', '.tsx', '.jsx', '.vue', '.svelte']`. */
  extensions?: string[];
}

function collectSourceFiles(dirs: string[], extensions: Set<string>): string[] {
  const contents: string[] = [];

  const walk = (target: string) => {
    if (!fs.existsSync(target)) {
      return;
    }
    const stat = fs.statSync(target);
    if (stat.isFile()) {
      if (extensions.has(path.extname(target))) {
        contents.push(fs.readFileSync(target, 'utf8'));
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

  return contents;
}

/**
 * PostCSS v8 compatible plugin factory for `@generatedpixel/gp-css`.
 */
export function gpCssPostcssPlugin(options: GpCssPostcssOptions = {}) {
  const contentDirs = options.contentDirs ?? ['src'];
  const extensions = new Set(options.extensions ?? ['.html', '.ts', '.tsx', '.jsx', '.vue', '.svelte']);

  return {
    postcssPlugin: '@generatedpixel/gp-css',
    Once(root: { toString: () => string; removeAll: () => void; append: (css: unknown) => void }, helpers: { parse?: (css: string) => unknown }) {
      const sourceCss = root.toString();
      if (!sourceCss.includes('@gp-css') && !sourceCss.includes('@theme')) {
        return;
      }

      const content = collectSourceFiles(contentDirs, extensions);
      const compiled = compile({
        ...options,
        inputCss: sourceCss,
        content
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

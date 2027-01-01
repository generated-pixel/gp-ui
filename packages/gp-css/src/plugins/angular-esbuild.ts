import fs from 'node:fs';
import path from 'node:path';
import { compile, type CompileConfig } from '../compiler/index.js';
import { GpCssFileCache } from '../compiler/file-cache.js';

export interface GpCssEsbuildOptions extends CompileConfig {
  /** Directory roots or file paths to scan for utility class names. */
  contentDirs?: string[];
  /** File extensions to scan when `contentDirs` is provided. Defaults to `['.html', '.ts', '.tsx', '.jsx', '.vue', '.svelte']`. */
  extensions?: string[];
  /** Optional CSS input file path to read before compiling. */
  inputFile?: string;
  /** Optional output CSS file path to write after compiling. */
  outputFile?: string;
}

/**
 * esbuild / Angular `@angular/build` plugin that automatically compiles gp-css utilities
 * on every build and watch rebuild using incremental caching and write-if-changed semantics.
 */
export function gpCssEsbuildPlugin(options: GpCssEsbuildOptions = {}) {
  const extensions = new Set(options.extensions ?? ['.html', '.ts', '.tsx', '.jsx', '.vue', '.svelte']);
  const cache = new GpCssFileCache();
  let lastWrittenCss: string | null = null;

  return {
    name: 'gp-css-esbuild',
    setup(build: { onStart: (cb: () => Promise<void> | void) => void }) {
      build.onStart(async () => {
        const excludedOut = options.outputFile ? path.resolve(options.outputFile) : null;
        const scannedContent = options.contentDirs?.length
          ? cache.collectFiles(options.contentDirs, extensions, excludedOut ? new Set([excludedOut]) : undefined)
              .contents
          : [];
        const inputCss =
          options.inputFile && fs.existsSync(options.inputFile)
            ? fs.readFileSync(options.inputFile, 'utf8')
            : options.inputCss;

        const result = compile({
          ...options,
          inputCss,
          content: [...(options.content ?? []), ...scannedContent]
        });

        if (options.outputFile && result.css !== lastWrittenCss) {
          const existing = fs.existsSync(options.outputFile) ? fs.readFileSync(options.outputFile, 'utf8') : null;
          if (existing !== result.css) {
            fs.mkdirSync(path.dirname(options.outputFile), { recursive: true });
            fs.writeFileSync(options.outputFile, result.css, 'utf8');
          }
          lastWrittenCss = result.css;
        }
      });
    }
  };
}

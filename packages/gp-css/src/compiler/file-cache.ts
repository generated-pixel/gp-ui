import fs from 'node:fs';
import path from 'node:path';
import { defaultTokens, type GpThemeTokens } from '../tokens/default-tokens.js';

interface CachedFileEntry {
  mtimeMs: number;
  size: number;
  content: string;
}

/**
 * Per-file incremental read cache keyed by absolute path + mtimeMs/size for fast PostCSS/Vite/esbuild rebuilds.
 */
export class GpCssFileCache {
  private readonly entries = new Map<string, CachedFileEntry>();

  public collectFiles(
    dirs: string[],
    extensions: Set<string>,
    excludePaths?: Set<string>
  ): { contents: string[]; filePaths: string[] } {
    const contents: string[] = [];
    const filePaths: string[] = [];
    const seen = new Set<string>();

    const walk = (target: string) => {
      if (!fs.existsSync(target) || excludePaths?.has(target)) {
        return;
      }
      const stat = fs.lstatSync(target);
      if (stat.isSymbolicLink()) {
        return;
      }
      if (stat.isFile()) {
        if (extensions.has(path.extname(target))) {
          seen.add(target);
          filePaths.push(target);
          const cached = this.entries.get(target);
          if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
            contents.push(cached.content);
          } else {
            const content = fs.readFileSync(target, 'utf8');
            this.entries.set(target, { mtimeMs: stat.mtimeMs, size: stat.size, content });
            contents.push(content);
          }
        }
        return;
      }
      for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
        if (entry.isSymbolicLink() || entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) {
          continue;
        }
        walk(path.join(target, entry.name));
      }
    };

    for (const dir of dirs) {
      walk(path.resolve(dir));
    }

    // Evict deleted files
    for (const key of this.entries.keys()) {
      if (!seen.has(key)) {
        this.entries.delete(key);
      }
    }

    return { contents, filePaths };
  }

  public clear(): void {
    this.entries.clear();
  }
}

export interface GpCssMetadataExport {
  version: string;
  colors: string[];
  spacing: string[];
  borderRadius: string[];
  variants: string[];
  containerUtilities: string[];
}

/**
 * Exports structured token & utility metadata for IDE/IntelliSense autocompletion tools.
 */
export function exportGpCssMetadata(tokens: GpThemeTokens = defaultTokens): GpCssMetadataExport {
  return {
    version: '1.3.0',
    colors: Object.keys(tokens.colors),
    spacing: Object.keys(tokens.spacing),
    borderRadius: Object.keys(tokens.borderRadius),
    variants: [
      'hover',
      'focus',
      'focus-visible',
      'focus-within',
      'active',
      'disabled',
      'dark',
      'rtl',
      'compact',
      'spacious',
      'starting',
      'group-hover',
      'peer-hover',
      'peer-focus',
      '@sm',
      '@md',
      '@lg',
      '@xl',
      '@2xl'
    ],
    containerUtilities: ['@container', '@container-normal']
  };
}

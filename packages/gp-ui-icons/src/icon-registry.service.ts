import { Injectable, InjectionToken, EnvironmentProviders, makeEnvironmentProviders, inject, signal } from '@angular/core';
import { GP_DEFAULT_ICONS } from './icons.data';

export interface GpIconsConfig {
  /** Custom SVG inner markup map (`name -> '<path .../>'`). */
  icons?: Record<string, string>;
  /** Whether to register the built-in 177 icons. Defaults to `true`. Set `false` for minimal bundles. */
  includeDefaults?: boolean;
}

export const GP_ICONS_CONFIG = new InjectionToken<GpIconsConfig>('GP_ICONS_CONFIG');

const FORBIDDEN_SVG_TAGS = new Set([
  'script',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'style',
  'animate',
  'animatemotion',
  'animatetransform',
  'set'
]);

/**
 * Allowlist-hardened SVG markup sanitizer stripping script/foreignObject/iframe/animate/set tags,
 * quoted or unquoted `on*` event handlers, and `javascript:`/`vbscript:`/`data:` URIs.
 */
export function sanitizeSvgMarkup(svg: string): string {
  if (!svg) {
    return '';
  }

  if (typeof DOMParser !== 'undefined') {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${svg}</svg>`, 'image/svg+xml');
      const root = doc.documentElement;
      if (root && !root.querySelector('parsererror')) {
        const cleanNode = (el: Element) => {
          for (const child of Array.from(el.children)) {
            const tag = child.tagName.toLowerCase();
            if (FORBIDDEN_SVG_TAGS.has(tag)) {
              child.remove();
              continue;
            }
            for (const attr of Array.from(child.attributes)) {
              const name = attr.name.toLowerCase();
              const val = attr.value.replace(/[\u0000-\u0020]+/g, '').toLowerCase();
              if (name.startsWith('on')) {
                child.removeAttribute(attr.name);
              } else if (
                (name === 'href' || name === 'xlink:href' || name === 'src') &&
                (val.startsWith('javascript:') || val.startsWith('vbscript:') || val.startsWith('data:'))
              ) {
                child.removeAttribute(attr.name);
              }
            }
            cleanNode(child);
          }
        };
        cleanNode(root);
        return root.innerHTML;
      }
    } catch {
      // Fall through to SSR regex sanitizer
    }
  }

  let out = svg;
  let prev = '';
  while (out !== prev) {
    prev = out;
    out = out
      .replace(/<(script|foreignObject|iframe|object|embed|style|animate\w*|set)\b[\s\S]*?(?:<\/\1>|\/?>)/gi, '')
      .replace(/([\s/])on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '$1')
      .replace(/(?:javascript|vbscript|data)\s*:/gi, '');
  }
  return out;
}

/**
 * Configures `@generatedpixel/gp-ui-icons` at application bootstrap.
 * Set `includeDefaults: false` to register only the exact icons your application uses.
 */
export function provideGpIcons(
  icons: Record<string, string> = {},
  options: { includeDefaults?: boolean } = {}
): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: GP_ICONS_CONFIG,
      useValue: {
        icons,
        includeDefaults: options.includeDefaults ?? true
      } satisfies GpIconsConfig
    }
  ]);
}

@Injectable({
  providedIn: 'root'
})
export class GpIconRegistry {
  private icons = new Map<string, string>();
  private readonly version = signal(0);

  constructor() {
    let config: GpIconsConfig | null = null;
    try {
      config = inject(GP_ICONS_CONFIG, { optional: true });
    } catch {
      config = null;
    }

    if (config?.includeDefaults !== false) {
      this.registerIcons(GP_DEFAULT_ICONS);
    }
    if (config?.icons) {
      this.registerIcons(config.icons);
    }
  }

  public registerIcon(name: string, svgContent: string): void {
    this.icons.set(name, sanitizeSvgMarkup(svgContent));
    this.version.update((v) => v + 1);
  }

  public registerIcons(icons: Record<string, string>): void {
    Object.entries(icons).forEach(([name, content]) => {
      this.icons.set(name, sanitizeSvgMarkup(content));
    });
    this.version.update((v) => v + 1);
  }

  public getIcon(name: string): string | undefined {
    this.version();
    return this.icons.get(name);
  }

  public hasIcon(name: string): boolean {
    this.version();
    return this.icons.has(name);
  }

  public register(name: string, svgContent: string): void {
    this.registerIcon(name, svgContent);
  }

  public registerMany(icons: Record<string, string>): void {
    this.registerIcons(icons);
  }

  public get(name: string): string | undefined {
    return this.getIcon(name);
  }

  public has(name: string): boolean {
    return this.hasIcon(name);
  }
}

export { GpIconRegistry as GpIconRegistryService };

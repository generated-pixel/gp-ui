/**
 * @generatedpixel/gp-css/runtime — Browser-safe & SSR-safe runtime utility compiler & injector.
 * Zero Node.js dependencies. Ideal for API-driven / CMS / dynamic class strings, RegExp safelists,
 * and arbitrary values (e.g. `bg-[#ff5500]`, `p-[18px]`, `text-[1.25rem]`, `[mask-type:luminance]`).
 */
import { GpCssGenerator } from './compiler/generator.js';
import type { GeneratedRule } from './compiler/generator.js';
import { resolveSafelist, enumerateKnownUtilities } from './compiler/safelist.js';
import type { GpCssSafelistEntry, GpCssSafelistPattern, ResolveSafelistOptions } from './compiler/safelist.js';
import { defaultTokens } from './tokens/default-tokens.js';
import type { GpThemeTokens } from './tokens/default-tokens.js';

export type { GpCssSafelistEntry, GpCssSafelistPattern, ResolveSafelistOptions, GpThemeTokens, GeneratedRule };
export { GpCssGenerator, resolveSafelist, enumerateKnownUtilities, defaultTokens };

export type GpCssClassInput = GpCssSafelistEntry | readonly GpCssSafelistEntry[];

export interface GpCssRuntimeOptions {
  /** Custom theme tokens. Defaults to `defaultTokens`. */
  tokens?: GpThemeTokens;
  /** Optional class prefix (e.g. `'gp-'`). */
  prefix?: string;
  /** DOM `<style>` element id used when injecting in the browser. Defaults to `'gp-css-runtime'`. */
  styleElementId?: string;
  /** Wrap emitted rules in a CSS `@layer` block. Defaults to `true`. */
  useLayer?: boolean;
  /** Cascade layer name when `useLayer` is enabled. Defaults to `'gp.utilities'`. */
  layerName?: string;
}

function normalizeInput(input: GpCssClassInput): readonly GpCssSafelistEntry[] {
  return Array.isArray(input) ? input : [input as GpCssSafelistEntry];
}

function formatRules(rules: GeneratedRule[], useLayer: boolean, layerName: string): string {
  if (rules.length === 0) {
    return '';
  }

  const standardRules: GeneratedRule[] = [];
  const mediaRules = new Map<string, GeneratedRule[]>();
  const containerRules = new Map<string, GeneratedRule[]>();

  for (const rule of rules) {
    if (rule.containerQuery) {
      if (!containerRules.has(rule.containerQuery)) {
        containerRules.set(rule.containerQuery, []);
      }
      containerRules.get(rule.containerQuery)!.push(rule);
    } else if (rule.mediaQuery) {
      if (!mediaRules.has(rule.mediaQuery)) {
        mediaRules.set(rule.mediaQuery, []);
      }
      mediaRules.get(rule.mediaQuery)!.push(rule);
    } else {
      standardRules.push(rule);
    }
  }

  const chunks: string[] = [];
  if (standardRules.length > 0) {
    chunks.push(standardRules.map((r) => r.cssText).join('\n'));
  }
  for (const [mq, mqRules] of mediaRules.entries()) {
    chunks.push(`@media ${mq} {\n${mqRules.map((r) => `  ${r.cssText}`).join('\n')}\n}`);
  }
  for (const [cq, cqRules] of containerRules.entries()) {
    chunks.push(`@container ${cq} {\n${cqRules.map((r) => `  ${r.cssText}`).join('\n')}\n}`);
  }

  const body = chunks.join('\n');
  if (!body) {
    return '';
  }
  return useLayer ? `@layer ${layerName} {\n${body}\n}` : body;
}

/**
 * Stateful runtime compiler that deduplicates and injects dynamic `gp-css` utility classes
 * (strings, RegExps, `{ pattern, variants }`, and arbitrary values) into `document.head`.
 */
export class GpCssRuntime {
  private readonly tokens: GpThemeTokens;
  private readonly prefix: string;
  private readonly styleElementId: string;
  private readonly useLayer: boolean;
  private readonly layerName: string;
  private readonly generator: GpCssGenerator;
  private readonly injectedClasses = new Set<string>();
  private readonly cssChunks: string[] = [];

  constructor(options: GpCssRuntimeOptions = {}) {
    this.tokens = options.tokens ?? defaultTokens;
    this.prefix = options.prefix ?? '';
    this.styleElementId = options.styleElementId ?? 'gp-css-runtime';
    this.useLayer = options.useLayer ?? true;
    this.layerName = options.layerName ?? 'gp.utilities';
    this.generator = new GpCssGenerator({ tokens: this.tokens, prefix: this.prefix });
  }

  /**
   * Compiles the given class input into CSS without mutating this runtime or touching the DOM.
   */
  public compile(input: GpCssClassInput): string {
    const candidates = resolveSafelist(normalizeInput(input), this.tokens, { prefix: this.prefix });
    const rules: GeneratedRule[] = [];
    for (const candidate of candidates) {
      const rule = this.generator.generateRule(candidate);
      if (rule) {
        rules.push(rule);
      }
    }
    return formatRules(rules, this.useLayer, this.layerName);
  }

  /**
   * Resolves, deduplicates, compiles, and injects utility classes into the managed `<style>` element.
   * Returns the newly generated CSS chunk (or `''` if all classes were already injected).
   */
  public add(input: GpCssClassInput): string {
    const candidates = resolveSafelist(normalizeInput(input), this.tokens, { prefix: this.prefix });
    const newRules: GeneratedRule[] = [];

    for (const candidate of candidates) {
      if (this.injectedClasses.has(candidate)) {
        continue;
      }
      const rule = this.generator.generateRule(candidate);
      if (rule) {
        this.injectedClasses.add(candidate);
        newRules.push(rule);
      }
    }

    const cssChunk = formatRules(newRules, this.useLayer, this.layerName);
    if (!cssChunk) {
      return '';
    }

    this.cssChunks.push(cssChunk);
    this.syncStyleElement();
    return cssChunk;
  }

  /**
   * Returns `true` if the given class name has already been compiled and registered by this runtime.
   */
  public has(className: string): boolean {
    return this.injectedClasses.has(className);
  }

  /**
   * Returns the full accumulated CSS currently managed by this runtime instance.
   */
  public getCss(): string {
    return this.cssChunks.join('\n');
  }

  /**
   * Clears all registered classes and removes the managed `<style>` element from the DOM.
   */
  public clear(): void {
    this.injectedClasses.clear();
    this.cssChunks.length = 0;
    if (typeof document !== 'undefined') {
      const existing = document.getElementById(this.styleElementId);
      if (existing) {
        existing.remove();
      }
    }
  }

  private syncStyleElement(): void {
    if (typeof document === 'undefined' || !document.head) {
      return;
    }
    let styleEl = document.getElementById(this.styleElementId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = this.styleElementId;
      styleEl.setAttribute('data-gp-css-runtime', 'true');
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = this.getCss();
  }
}

let defaultRuntime: GpCssRuntime | null = null;

function getDefaultRuntime(): GpCssRuntime {
  if (!defaultRuntime) {
    defaultRuntime = new GpCssRuntime();
  }
  return defaultRuntime;
}

/**
 * Creates a dedicated `GpCssRuntime` instance with custom tokens, prefix, or style element ID.
 */
export function createGpCssRuntime(options?: GpCssRuntimeOptions): GpCssRuntime {
  return new GpCssRuntime(options);
}

/**
 * Pure helper to compile dynamic classes (string, RegExp, `{ pattern, variants }`, or arbitrary values)
 * into CSS without touching the DOM.
 */
export function compileGpClasses(
  input: GpCssClassInput,
  options?: Pick<GpCssRuntimeOptions, 'tokens' | 'prefix' | 'useLayer' | 'layerName'>
): string {
  const runtime = new GpCssRuntime(options);
  return runtime.compile(input);
}

/**
 * Convenience helper to compile and inject dynamic classes (e.g. from an API endpoint)
 * into `document.head` at runtime. Deduplicates across calls when using the default runtime.
 */
export function injectGpClasses(input: GpCssClassInput, options?: GpCssRuntimeOptions): string {
  if (options) {
    const runtime = new GpCssRuntime(options);
    return runtime.add(input);
  }
  return getDefaultRuntime().add(input);
}

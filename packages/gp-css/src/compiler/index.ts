import { scanContent } from './scanner.js';
import type { ScanOptions } from './scanner.js';
import { GpCssGenerator } from './generator.js';
import type { GeneratorOptions, GeneratedRule } from './generator.js';
import { processDirectives } from './directives.js';
import { extractThemeDirective } from './theme-directive.js';
import { defaultTokens } from '../tokens/default-tokens.js';
import type { GpThemeTokens } from '../tokens/default-tokens.js';
import { GpCssPlugin } from './plugins.js';
import { resolveSafelist } from './safelist.js';
import type { GpCssSafelistEntry, GpCssSafelistPattern, ResolveSafelistOptions } from './safelist.js';

export type { GpCssSafelistEntry, GpCssSafelistPattern, ResolveSafelistOptions };

export interface CompileConfig {
  content?: string[];
  /**
   * Tailwind-style safelist of classes to always generate — accepts exact strings (including
   * space-separated lists and arbitrary values like `'bg-[#ff0088]'`), `RegExp` patterns, or
   * `{ pattern: RegExp | string, variants?: string[] }` objects.
   */
  safelist?: GpCssSafelistEntry[];
  inputCss?: string;
  prefix?: string;
  tokens?: GpThemeTokens;
  plugins?: GpCssPlugin[];
  minify?: boolean;
  /** Wrap emitted directives in CSS cascade layers (`@layer gp-theme, gp-base, gp-components, gp-utilities;`). */
  useLayer?: boolean;
}

export interface CompileResult {
  css: string;
  scannedCandidatesCount: number;
  matchedRulesCount: number;
}

export function compile(config: CompileConfig = {}): CompileResult {
  const baseTokens = config.tokens || defaultTokens;
  const rawInputCss = config.inputCss || '@gp-css theme;\n@gp-css base;\n@gp-css components;\n@gp-css utilities;';
  const themeExtraction = extractThemeDirective(rawInputCss, baseTokens, Boolean(config.useLayer));
  const tokens: GpThemeTokens =
    config.plugins && config.plugins.length > 0
      ? {
          ...themeExtraction.tokens,
          colors: { ...themeExtraction.tokens.colors },
          spacing: { ...themeExtraction.tokens.spacing },
          borderRadius: { ...themeExtraction.tokens.borderRadius }
        }
      : themeExtraction.tokens;
  const candidates = new Set<string>();

  const customUtilities = new Map<string, string>();
  const customComponents: string[] = [];

  if (config.plugins) {
    for (const plugin of config.plugins) {
      plugin({
        tokens,
        addUtility: (name, css) => customUtilities.set(name, css),
        addComponent: (selector, css) => customComponents.push(`${selector} { ${css} }`)
      });
    }
  }

  const generator = new GpCssGenerator({ tokens, prefix: config.prefix });

  if (config.content) {
    for (const src of config.content) {
      const found = scanContent(src);
      for (const item of found) {
        candidates.add(item);
      }
    }
  }

  if (config.safelist && config.safelist.length > 0) {
    const safelisted = resolveSafelist(config.safelist, tokens, {
      prefix: config.prefix,
      extraUtilities: customUtilities.keys()
    });
    for (const item of safelisted) {
      candidates.add(item);
    }
  }

  const standardRules: GeneratedRule[] = [];
  const mediaRules: Map<string, GeneratedRule[]> = new Map();
  const containerRules: Map<string, GeneratedRule[]> = new Map();

  for (const [name, cssText] of customUtilities.entries()) {
    standardRules.push({
      className: name,
      selector: `.${name}`,
      cssText: `.${name} { ${cssText} }`
    });
  }

  for (const candidate of candidates) {
    const rule = generator.generateRule(candidate);
    if (rule) {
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
  }

  let utilitiesCss = standardRules.map((r) => r.cssText).join('\n');

  if (customComponents.length > 0) {
    utilitiesCss = customComponents.join('\n') + '\n' + utilitiesCss;
  }

  for (const [mediaQuery, rules] of mediaRules.entries()) {
    utilitiesCss += `\n@media ${mediaQuery} {\n` + rules.map((r) => `  ${r.cssText}`).join('\n') + '\n}';
  }

  for (const [containerQuery, rules] of containerRules.entries()) {
    utilitiesCss += `\n@container ${containerQuery} {\n` + rules.map((r) => `  ${r.cssText}`).join('\n') + '\n}';
  }

  const { css: finalCss, hasUtilitiesDirective } = processDirectives(
    themeExtraction.css,
    generator,
    utilitiesCss,
    tokens,
    Boolean(config.useLayer)
  );

  let outputCss = finalCss;
  if (!hasUtilitiesDirective && utilitiesCss) {
    outputCss += '\n/* gp-css utilities */\n' + utilitiesCss;
  }

  if (config.minify) {
    outputCss = minifyCss(outputCss);
  }

  return {
    css: outputCss,
    scannedCandidatesCount: candidates.size,
    matchedRulesCount:
      standardRules.length +
      Array.from(mediaRules.values()).reduce((a, b) => a + b.length, 0) +
      Array.from(containerRules.values()).reduce((a, b) => a + b.length, 0)
  };
}

function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,])\s*/g, '$1')
    .trim();
}

import type { GpThemeTokens } from '../tokens/default-tokens.js';

export interface GpCssSafelistPattern {
  /** RegExp matched against known utility classes, or an exact class string (supports arbitrary values like `bg-[#ff0088]`). */
  pattern: RegExp | string;
  /** Optional Tailwind-style variants to generate for each match (e.g. `['hover', 'focus', 'dark', 'md']`). */
  variants?: string[];
}

/**
 * Tailwind-compatible safelist entry:
 * - `string`: exact class name or space-separated class list (supports variants & arbitrary values)
 * - `RegExp`: matches against known theme/utility classes (and variant prefixes when the regex includes `:`)
 * - `{ pattern, variants }`: matches a `RegExp` or exact string (including arbitrary values) and generates each variant
 */
export type GpCssSafelistEntry = string | RegExp | GpCssSafelistPattern;

export interface ResolveSafelistOptions {
  prefix?: string;
  extraUtilities?: Iterable<string>;
}

const STATIC_UTILITIES: readonly string[] = [
  'block',
  'inline-block',
  'inline',
  'flex',
  'inline-flex',
  'grid',
  'inline-grid',
  'hidden',
  'flex-row',
  'flex-row-reverse',
  'flex-col',
  'flex-col-reverse',
  'flex-wrap',
  'flex-nowrap',
  'flex-1',
  'flex-auto',
  'flex-initial',
  'flex-none',
  'grow',
  'grow-0',
  'shrink',
  'shrink-0',
  'items-start',
  'items-end',
  'items-center',
  'items-baseline',
  'items-stretch',
  'justify-start',
  'justify-end',
  'justify-center',
  'justify-between',
  'justify-around',
  'justify-evenly',
  'self-auto',
  'self-start',
  'self-end',
  'self-center',
  'self-stretch',
  'content-center',
  'content-start',
  'content-end',
  'content-between',
  'content-around',
  'place-items-center',
  'place-items-start',
  'place-items-end',
  'place-items-stretch',
  'place-content-center',
  'place-content-between',
  'text-left',
  'text-center',
  'text-right',
  'text-justify',
  'text-transparent',
  'uppercase',
  'lowercase',
  'capitalize',
  'normal-case',
  'italic',
  'not-italic',
  'underline',
  'line-through',
  'no-underline',
  'truncate',
  'bg-clip-text',
  '@container',
  '@container-normal',
  'relative',
  'absolute',
  'fixed',
  'sticky',
  'inset-0',
  'inset-x-0',
  'inset-y-0',
  'top-0',
  'right-0',
  'bottom-0',
  'left-0',
  'w-full',
  'w-screen',
  'w-auto',
  'h-full',
  'h-screen',
  'h-auto',
  'min-h-screen',
  'max-w-full',
  'overflow-hidden',
  'overflow-auto',
  'overflow-scroll',
  'pointer-events-none',
  'pointer-events-auto',
  'select-none',
  'select-all',
  'select-text',
  'transform',
  'transform-gpu',
  'transition-all',
  'transition',
  'ease-linear',
  'ease-in',
  'ease-out',
  'ease-in-out',
  'ring',
  'glass',
  'glass-panel',
  'glow',
  'glow-accent',
  'glow-purple',
  'rounded',
  'shadow',
  'backdrop-blur',
  'font-thin',
  'font-extralight',
  'font-light',
  'font-normal',
  'font-medium',
  'font-semibold',
  'font-bold',
  'font-extrabold',
  'font-black',
  'bg-gradient-to-r',
  'bg-gradient-to-l',
  'bg-gradient-to-t',
  'bg-gradient-to-b',
  'bg-gradient-to-br',
  'bg-gradient-to-bl',
  'bg-gradient-to-tr',
  'bg-gradient-to-tl',
  'grid-cols-none',
  'grid-rows-none',
  'col-span-full',
  'row-span-full',
  'order-first',
  'order-last',
  'order-none'
];

const SPACING_PREFIXES: readonly string[] = [
  'p',
  'px',
  'py',
  'pt',
  'pr',
  'pb',
  'pl',
  'ps',
  'pe',
  'm',
  'mx',
  'my',
  'mt',
  'mr',
  'mb',
  'ml',
  'ms',
  'me',
  'gap',
  'gap-x',
  'gap-y',
  'w',
  'min-w',
  'max-w',
  'h',
  'min-h',
  'max-h',
  'inset',
  'inset-x',
  'inset-y',
  'top',
  'right',
  'bottom',
  'left'
];

const COLOR_PREFIXES: readonly string[] = ['bg', 'text', 'border', 'from', 'to', 'ring'];

const KNOWN_VARIANTS: readonly string[] = [
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '@sm',
  '@md',
  '@lg',
  '@xl',
  '@2xl',
  'hover',
  'focus',
  'focus-within',
  'focus-visible',
  'active',
  'disabled',
  'first',
  'last',
  'odd',
  'even',
  'peer-hover',
  'peer-focus',
  'group-hover',
  'dark',
  'rtl',
  'compact',
  'spacious',
  'starting'
];

/**
 * Enumerates all known base utility class names derivable from the active `GpThemeTokens`.
 */
export function enumerateKnownUtilities(tokens: GpThemeTokens, extraUtilities?: Iterable<string>): string[] {
  const result = new Set<string>(STATIC_UTILITIES);

  for (const prefix of SPACING_PREFIXES) {
    for (const key of Object.keys(tokens.spacing)) {
      result.add(`${prefix}-${key}`);
    }
  }

  for (const prefix of COLOR_PREFIXES) {
    for (const key of Object.keys(tokens.colors)) {
      result.add(`${prefix}-${key}`);
    }
  }

  for (const key of Object.keys(tokens.gradients)) {
    result.add(`bg-${key}`);
  }

  for (const key of Object.keys(tokens.fontSize)) {
    result.add(`text-${key}`);
  }

  for (const key of Object.keys(tokens.fontFamily)) {
    result.add(`font-${key}`);
  }

  for (const key of Object.keys(tokens.borderRadius)) {
    if (key !== 'DEFAULT') {
      result.add(`rounded-${key}`);
    }
  }

  for (const key of Object.keys(tokens.boxShadow)) {
    if (key !== 'DEFAULT') {
      result.add(`shadow-${key}`);
    }
  }

  for (const key of Object.keys(tokens.backdropBlur)) {
    if (key !== 'DEFAULT') {
      result.add(`backdrop-blur-${key}`);
    }
  }

  for (const key of Object.keys(tokens.animations)) {
    result.add(`animate-${key}`);
  }

  for (const key of Object.keys(tokens.transitionDuration)) {
    result.add(`duration-${key}`);
    result.add(`delay-${key}`);
  }

  for (const key of Object.keys(tokens.transforms.scale)) {
    result.add(`scale-${key}`);
  }

  for (const key of Object.keys(tokens.transforms.rotate)) {
    if (key.startsWith('-')) {
      result.add(`-rotate-${key.slice(1)}`);
    } else {
      result.add(`rotate-${key}`);
    }
  }

  for (const key of Object.keys(tokens.ringWidth)) {
    result.add(`ring-${key}`);
  }

  for (const key of Object.keys(tokens.zIndex)) {
    result.add(`z-${key}`);
  }

  for (let i = 0; i <= 100; i += 5) {
    result.add(`opacity-${i}`);
  }

  for (const w of [0, 1, 2, 4, 8]) {
    result.add(`border-${w}`);
  }

  for (let i = 1; i <= 12; i++) {
    result.add(`grid-cols-${i}`);
    result.add(`grid-rows-${i}`);
    result.add(`col-span-${i}`);
    result.add(`row-span-${i}`);
    result.add(`order-${i}`);
  }

  if (extraUtilities) {
    for (const util of extraUtilities) {
      result.add(util);
    }
  }

  return Array.from(result);
}

/**
 * Resolves Tailwind-style `safelist` entries (exact strings, space-separated strings, RegExps,
 * and `{ pattern, variants }` objects — including arbitrary value classes) into concrete class candidates.
 */
export function resolveSafelist(
  safelist: readonly GpCssSafelistEntry[] | undefined,
  tokens: GpThemeTokens,
  options: ResolveSafelistOptions = {}
): Set<string> {
  const candidates = new Set<string>();
  if (!safelist || safelist.length === 0) {
    return candidates;
  }

  const prefix = options.prefix || '';
  let cachedCatalog: string[] | null = null;
  const getCatalog = (): string[] => {
    if (!cachedCatalog) {
      cachedCatalog = enumerateKnownUtilities(tokens, options.extraUtilities);
    }
    return cachedCatalog;
  };

  const applyPrefix = (cls: string): string => {
    if (!prefix || cls.startsWith(prefix)) {
      return cls;
    }
    return `${prefix}${cls}`;
  };

  const addWithVariants = (baseClass: string, variants?: readonly string[]) => {
    const trimmed = baseClass.trim();
    if (!trimmed) {
      return;
    }
    candidates.add(applyPrefix(trimmed));
    if (variants && variants.length > 0) {
      for (const variant of variants) {
        const cleanVariant = variant.trim().replace(/:+$/, '');
        if (cleanVariant) {
          candidates.add(applyPrefix(`${cleanVariant}:${trimmed}`));
        }
      }
    }
  };

  const matchRegexAgainstCatalog = (rawRegex: RegExp, variants?: readonly string[]) => {
    // Strip stateful flags (g/y) so `.test()` never skips matches due to `lastIndex`
    const flags = rawRegex.flags.replace(/[gy]/g, '');
    const regex = new RegExp(rawRegex.source, flags);
    const catalog = getCatalog();
    const testsVariantInRegex = !variants?.length && rawRegex.source.includes(':');

    for (const util of catalog) {
      if (regex.test(util)) {
        addWithVariants(util, variants);
      } else if (prefix && regex.test(`${prefix}${util}`)) {
        addWithVariants(`${prefix}${util}`, variants);
      }

      if (testsVariantInRegex) {
        for (const variant of KNOWN_VARIANTS) {
          const variantClass = `${variant}:${util}`;
          if (regex.test(variantClass)) {
            candidates.add(applyPrefix(variantClass));
          } else if (prefix && regex.test(`${prefix}${variantClass}`)) {
            candidates.add(`${prefix}${variantClass}`);
          }
        }
      }
    }
  };

  for (const entry of safelist) {
    if (typeof entry === 'string') {
      for (const token of entry.trim().split(/\s+/)) {
        if (token) {
          candidates.add(token);
        }
      }
    } else if (entry instanceof RegExp) {
      matchRegexAgainstCatalog(entry);
    } else if (entry && typeof entry === 'object' && 'pattern' in entry) {
      const { pattern, variants } = entry;
      if (pattern instanceof RegExp) {
        matchRegexAgainstCatalog(pattern, variants);
      } else if (typeof pattern === 'string') {
        for (const token of pattern.trim().split(/\s+/)) {
          if (token) {
            addWithVariants(token, variants);
          }
        }
      }
    }
  }

  return candidates;
}

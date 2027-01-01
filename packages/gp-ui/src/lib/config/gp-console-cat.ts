import { GP_UI_VERSION } from '../version';

export const GP_CONSOLE_CAT_ASCII = [
  '          /\\_____/\\',
  '         /  o   o  \\',
  '        ( ==  ^  == )',
  '         )         (',
  '        (           )',
  '       ( (  )   (  ) )',
  '      (__(__)___(__)__)'
].join('\n');

let consoleCatPrinted = false;

/**
 * Displays the Generated Pixel ASCII cat greeting once in the browser DevTools console.
 * Automatically skipped in SSR / Node / jsdom test environments.
 */
export function printGpConsoleCat(force = false): void {
  if (consoleCatPrinted && !force) {
    return;
  }
  if (typeof window === 'undefined' || typeof console === 'undefined') {
    return;
  }
  if (
    !force &&
    (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent || ''))
  ) {
    return;
  }

  consoleCatPrinted = true;
  console.log(
    `%c${GP_CONSOLE_CAT_ASCII}\n%c  @generatedpixel/gp-ui v${GP_UI_VERSION} %c Gemma says hi! Crafted with Pride & Pixels 🏳️‍🌈`,
    'color: #5bcefa; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 700; line-height: 1.25;',
    'background: linear-gradient(90deg, #e40303, #ff8c00, #ffed00, #008026, #004dff, #750787); color: #ffffff; font-weight: 700; padding: 2px 8px; border-radius: 4px;',
    'color: #f5a9b8; font-weight: 600;'
  );
}

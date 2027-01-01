import { GpCssGenerator } from './generator.js';
import { defaultTokens } from '../tokens/default-tokens.js';
import type { GpThemeTokens } from '../tokens/default-tokens.js';

export interface DirectiveProcessResult {
  css: string;
  hasUtilitiesDirective: boolean;
}

export function processDirectives(
  cssInput: string,
  generator: GpCssGenerator,
  generatedUtilitiesCss: string,
  tokens: GpThemeTokens = defaultTokens,
  useLayer = false
): DirectiveProcessResult {
  let output = cssInput;
  let hasUtilitiesDirective = false;
  const wrapLayer = (layer: string, body: string) => (useLayer ? `@layer ${layer} {\n${body}\n}` : body);

  if (output.includes('@gp-css theme;')) {
    const themeVars = generateThemeCssVariables(tokens);
    output = output.replace('@gp-css theme;', () => wrapLayer('gp.theme', themeVars));
  }

  if (output.includes('@gp-css base;')) {
    const baseStyles = `
*, ::before, ::after {
  box-sizing: border-box;
  border-width: 0;
  border-style: solid;
  border-color: currentColor;
}
html {
  line-height: 1.5;
  -webkit-text-size-adjust: 100%;
  tab-size: 4;
  font-family: ${tokens.fontFamily['sans']};
}
body {
  margin: 0;
  line-height: inherit;
  color: ${tokens.colors['text-main']};
  background-color: ${tokens.colors['bg-top']};
}

@keyframes gp-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes gp-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
@keyframes gp-bounce {
  0%, 100% { transform: translateY(-25%); animation-timing-function: cubic-bezier(0.8,0,1,1); }
  50% { transform: translateY(0); animation-timing-function: cubic-bezier(0,0,0.2,1); }
}
@keyframes gp-fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes gp-slideUp {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes gp-shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes gp-glowPulse {
  from { box-shadow: 0 0 15px rgba(103, 232, 249, 0.2); }
  to { box-shadow: 0 0 35px rgba(103, 232, 249, 0.5); }
}
`;
    output = output.replace('@gp-css base;', () => wrapLayer('gp.reset', baseStyles));
  }

  if (output.includes('@gp-css components;')) {
    const componentStyles = `
.gp-card {
  background: ${tokens.colors['panel']};
  border: 1px solid ${tokens.colors['panel-border']};
  border-radius: ${tokens.borderRadius['xl']};
  padding: ${tokens.spacing['6']};
  box-shadow: ${tokens.boxShadow['panel']};
  backdrop-filter: blur(12px);
}
.gp-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: ${tokens.spacing['2.5']} ${tokens.spacing['5']};
  font-weight: 600;
  border-radius: ${tokens.borderRadius['lg']};
  transition: all 150ms ease;
  cursor: pointer;
}
.gp-btn-primary {
  background: ${tokens.gradients['accent']};
  color: #0b1220;
}
.gp-btn-primary:hover {
  box-shadow: ${tokens.boxShadow['glow']};
  transform: translateY(-1px);
}
`;
    output = output.replace('@gp-css components;', () => wrapLayer('gp.components', componentStyles));
  }

  if (output.includes('@gp-css utilities;')) {
    hasUtilitiesDirective = true;
    output = output.replace('@gp-css utilities;', () => wrapLayer('gp.utilities', generatedUtilitiesCss));
  }

  output = output.replace(/@apply\s+([^;}]+);?/g, (_, classesStr) => {
    const classes = classesStr.trim().split(/\s+/);
    const rules: string[] = [];
    for (const cls of classes) {
      const rule = generator.generateRule(cls);
      if (rule) {
        const match = rule.cssText.match(/\{([^}]+)\}/);
        if (match) {
          rules.push(match[1].trim());
        }
      }
    }
    return rules.join(' ');
  });

  if (useLayer) {
    output = `@layer gp.reset, gp.tokens, gp.compat, gp.theme, gp.components, gp.utilities;\n${output}`;
  }

  return { css: output, hasUtilitiesDirective };
}

function generateThemeCssVariables(tokens: GpThemeTokens): string {
  const vars: string[] = [':root {'];
  for (const [key, val] of Object.entries(tokens.colors)) {
    const resolved = unwrapCssVarFallback(val);
    if (!resolved.startsWith('var(--gp-')) {
      vars.push(`  --gp-color-${toCssVariableSegment(key)}: ${resolved};`);
    }
  }
  for (const [key, val] of Object.entries(tokens.borderRadius)) {
    const resolved = unwrapCssVarFallback(val);
    if (!resolved.startsWith('var(--gp-')) {
      vars.push(`  --gp-radius-${toCssVariableSegment(key)}: ${resolved};`);
    }
  }
  for (const [key, val] of Object.entries(tokens.spacing)) {
    const resolved = unwrapCssVarFallback(val);
    if (!resolved.startsWith('var(--gp-')) {
      vars.push(`  --gp-space-${toCssVariableSegment(key)}: ${resolved};`);
    }
  }
  vars.push('}');
  return vars.join('\n');
}

function unwrapCssVarFallback(val: string): string {
  let current = val.trim();
  while (current.startsWith('var(') && current.endsWith(')')) {
    let depth = 0;
    let firstCommaAtDepth1 = -1;
    let closesAtEnd = false;
    for (let i = 0; i < current.length; i++) {
      const ch = current[i];
      if (ch === '(') {
        depth++;
      } else if (ch === ')') {
        depth--;
        if (depth === 0) {
          closesAtEnd = i === current.length - 1;
          break;
        }
      } else if (ch === ',' && depth === 1 && firstCommaAtDepth1 === -1) {
        firstCommaAtDepth1 = i;
      }
    }
    if (!closesAtEnd || firstCommaAtDepth1 === -1) {
      return current;
    }
    current = current.slice(firstCommaAtDepth1 + 1, -1).trim();
  }
  return current;
}

function toCssVariableSegment(key: string): string {
  return key.replace(/[^a-zA-Z0-9_-]/g, '-');
}

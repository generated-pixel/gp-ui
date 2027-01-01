/**
 * @file expression-parser.ts
 * Zero-dependency, CSP-safe recursive-descent expression & formula evaluator for @generatedpixel/gp-rules.
 * Replaces `new Function(...)` so rule expressions and formulas work safely under strict Content Security Policy.
 */

type TokenType =
  | 'number'
  | 'string'
  | 'identifier'
  | 'operator'
  | 'lparen'
  | 'rparen'
  | 'lbracket'
  | 'rbracket'
  | 'comma'
  | 'dot'
  | 'question'
  | 'colon'
  | 'eof';

interface Token {
  type: TokenType;
  value: string;
  position: number;
}

const BLOCKED_IDENTIFIERS = new Set([
  'window',
  'document',
  'globalThis',
  'Function',
  'constructor',
  '__proto__',
  'prototype',
  'eval',
  'import',
  'require',
  'process'
]);

const BLOCKED_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

const MULTI_CHAR_OPERATORS = ['===', '!==', '==', '!=', '<=', '>=', '&&', '||', '??'];
const SINGLE_CHAR_OPERATORS = new Set(['+', '-', '*', '/', '%', '<', '>', '!']);

export type GpExpressionFunctionMap = Record<string, (...args: any[]) => any>;

export interface GpExpressionValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * CSP-safe expression and formula evaluator.
 */
export class GpExpressionEvaluator {
  private static readonly TOKEN_CACHE_MAX = 512;
  private static readonly tokenCache = new Map<string, Token[]>();

  /**
   * Validate an expression or formula string without executing it.
   */
  public static validate(source: string): GpExpressionValidationResult {
    try {
      const tokens = this.getCachedTokens(source);
      const parser = new ExpressionParser(tokens, {}, {}, true);
      parser.parse();
      return { valid: true };
    } catch (err: any) {
      return { valid: false, error: err?.message || 'Invalid expression syntax' };
    }
  }

  /**
   * Evaluate an expression or formula against a variable scope and allowlisted functions.
   */
  public static evaluate(
    source: string,
    variables: Record<string, any> = {},
    functions: GpExpressionFunctionMap = {}
  ): any {
    const tokens = this.getCachedTokens(source);
    const parser = new ExpressionParser(tokens, variables, functions, false);
    return parser.parse();
  }

  private static getCachedTokens(source: string): Token[] {
    const cached = this.tokenCache.get(source);
    if (cached) {
      this.tokenCache.delete(source);
      this.tokenCache.set(source, cached);
      return cached;
    }
    const tokens = this.tokenize(source);
    if (this.tokenCache.size >= this.TOKEN_CACHE_MAX) {
      const firstKey = this.tokenCache.keys().next().value;
      if (firstKey !== undefined) {
        this.tokenCache.delete(firstKey);
      }
    }
    this.tokenCache.set(source, tokens);
    return tokens;
  }

  /**
   * Tokenize an expression string into a flat token stream.
   */
  public static tokenize(source: string): Token[] {
    const tokens: Token[] = [];
    const len = source.length;
    let i = 0;

    while (i < len) {
      const ch = source[i];

      // Whitespace
      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      // Number literal (e.g. 42, 3.14, .5)
      if (/[0-9]/.test(ch) || (ch === '.' && i + 1 < len && /[0-9]/.test(source[i + 1]))) {
        const start = i;
        let hasDot = false;
        while (i < len && (/[0-9]/.test(source[i]) || (source[i] === '.' && !hasDot))) {
          if (source[i] === '.') {
            hasDot = true;
          }
          i++;
        }
        tokens.push({ type: 'number', value: source.slice(start, i), position: start });
        continue;
      }

      // String literal ('...' or "...")
      if (ch === "'" || ch === '"') {
        const quote = ch;
        const start = i;
        i++;
        let str = '';
        let closed = false;
        while (i < len) {
          const c = source[i];
          if (c === '\\' && i + 1 < len) {
            const next = source[i + 1];
            if (next === 'n') {
              str += '\n';
            } else if (next === 't') {
              str += '\t';
            } else if (next === 'r') {
              str += '\r';
            } else {
              str += next;
            }
            i += 2;
            continue;
          }
          if (c === quote) {
            closed = true;
            i++;
            break;
          }
          str += c;
          i++;
        }
        if (!closed) {
          throw new Error(`Unterminated string literal at position ${start}`);
        }
        tokens.push({ type: 'string', value: str, position: start });
        continue;
      }

      // Identifier
      if (/[a-zA-Z_$]/.test(ch)) {
        const start = i;
        while (i < len && /[a-zA-Z0-9_$]/.test(source[i])) {
          i++;
        }
        const ident = source.slice(start, i);
        if (BLOCKED_IDENTIFIERS.has(ident)) {
          throw new Error(`Blocked unsafe identifier "${ident}" at position ${start}`);
        }
        tokens.push({ type: 'identifier', value: ident, position: start });
        continue;
      }

      // Multi-char operators
      let matchedOp: string | null = null;
      for (const op of MULTI_CHAR_OPERATORS) {
        if (source.startsWith(op, i)) {
          matchedOp = op;
          break;
        }
      }
      if (matchedOp) {
        tokens.push({ type: 'operator', value: matchedOp, position: i });
        i += matchedOp.length;
        continue;
      }

      // Single-char operators
      if (SINGLE_CHAR_OPERATORS.has(ch)) {
        tokens.push({ type: 'operator', value: ch, position: i });
        i++;
        continue;
      }

      // Punctuation
      if (ch === '(') {
        tokens.push({ type: 'lparen', value: ch, position: i++ });
        continue;
      }
      if (ch === ')') {
        tokens.push({ type: 'rparen', value: ch, position: i++ });
        continue;
      }
      if (ch === '[') {
        tokens.push({ type: 'lbracket', value: ch, position: i++ });
        continue;
      }
      if (ch === ']') {
        tokens.push({ type: 'rbracket', value: ch, position: i++ });
        continue;
      }
      if (ch === ',') {
        tokens.push({ type: 'comma', value: ch, position: i++ });
        continue;
      }
      if (ch === '.') {
        tokens.push({ type: 'dot', value: ch, position: i++ });
        continue;
      }
      if (ch === '?') {
        tokens.push({ type: 'question', value: ch, position: i++ });
        continue;
      }
      if (ch === ':') {
        tokens.push({ type: 'colon', value: ch, position: i++ });
        continue;
      }

      throw new Error(`Unexpected character "${ch}" at position ${i}`);
    }

    tokens.push({ type: 'eof', value: '', position: len });
    return tokens;
  }
}

class ExpressionParser {
  private pos = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly variables: Record<string, any>,
    private readonly functions: GpExpressionFunctionMap,
    private readonly dryRun: boolean
  ) {}

  public parse(): any {
    if (this.peek().type === 'eof') {
      throw new Error('Expression cannot be empty');
    }
    const result = this.parseTernary(true);
    if (this.peek().type !== 'eof') {
      throw new Error(`Unexpected token "${this.peek().value}" at position ${this.peek().position}`);
    }
    return result;
  }

  private peek(): Token {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    return this.tokens[this.pos++];
  }

  private matchOperator(...ops: string[]): string | null {
    const tok = this.peek();
    if (tok.type === 'operator' && ops.includes(tok.value)) {
      this.pos++;
      return tok.value;
    }
    return null;
  }

  private expect(type: TokenType, label: string): Token {
    const tok = this.peek();
    if (tok.type !== type) {
      throw new Error(`Expected ${label} at position ${tok.position}, found "${tok.value || 'EOF'}"`);
    }
    return this.consume();
  }

  private parseTernary(evaluate: boolean): any {
    const condition = this.parseNullish(evaluate);
    if (this.peek().type === 'question') {
      this.consume();
      const shouldEvalTrue = evaluate && !this.dryRun && Boolean(condition);
      const trueVal = this.parseTernary(shouldEvalTrue);
      this.expect('colon', '":"');
      const shouldEvalFalse = evaluate && !this.dryRun && !Boolean(condition);
      const falseVal = this.parseTernary(shouldEvalFalse);
      if (!evaluate || this.dryRun) {
        return undefined;
      }
      return Boolean(condition) ? trueVal : falseVal;
    }
    return condition;
  }

  private parseNullish(evaluate: boolean): any {
    let left = this.parseLogicalOr(evaluate);
    while (this.matchOperator('??')) {
      const shouldEvalRight = evaluate && !this.dryRun && (left === null || left === undefined);
      const right = this.parseLogicalOr(shouldEvalRight);
      if (evaluate && !this.dryRun && (left === null || left === undefined)) {
        left = right;
      }
    }
    return left;
  }

  private parseLogicalOr(evaluate: boolean): any {
    let left = this.parseLogicalAnd(evaluate);
    while (this.matchOperator('||')) {
      const shouldEvalRight = evaluate && !this.dryRun && !Boolean(left);
      const right = this.parseLogicalAnd(shouldEvalRight);
      if (evaluate && !this.dryRun) {
        left = left || right;
      }
    }
    return left;
  }

  private parseLogicalAnd(evaluate: boolean): any {
    let left = this.parseEquality(evaluate);
    while (this.matchOperator('&&')) {
      const shouldEvalRight = evaluate && !this.dryRun && Boolean(left);
      const right = this.parseEquality(shouldEvalRight);
      if (evaluate && !this.dryRun) {
        left = left && right;
      }
    }
    return left;
  }

  private parseEquality(evaluate: boolean): any {
    let left = this.parseRelational(evaluate);
    let op: string | null;
    while ((op = this.matchOperator('===', '!==', '==', '!='))) {
      const right = this.parseRelational(evaluate);
      if (evaluate && !this.dryRun) {
        switch (op) {
          case '===':
            left = left === right;
            break;
          case '!==':
            left = left !== right;
            break;
          case '==':
            left = left == right;
            break;
          case '!=':
            left = left != right;
            break;
        }
      }
    }
    return left;
  }

  private parseRelational(evaluate: boolean): any {
    let left = this.parseAdditive(evaluate);
    let op: string | null;
    while ((op = this.matchOperator('<', '<=', '>', '>='))) {
      const right = this.parseAdditive(evaluate);
      if (evaluate && !this.dryRun) {
        switch (op) {
          case '<':
            left = left < right;
            break;
          case '<=':
            left = left <= right;
            break;
          case '>':
            left = left > right;
            break;
          case '>=':
            left = left >= right;
            break;
        }
      }
    }
    return left;
  }

  private parseAdditive(evaluate: boolean): any {
    let left = this.parseMultiplicative(evaluate);
    let op: string | null;
    while ((op = this.matchOperator('+', '-'))) {
      const right = this.parseMultiplicative(evaluate);
      if (evaluate && !this.dryRun) {
        left = op === '+' ? left + right : Number(left) - Number(right);
      }
    }
    return left;
  }

  private parseMultiplicative(evaluate: boolean): any {
    let left = this.parseUnary(evaluate);
    let op: string | null;
    while ((op = this.matchOperator('*', '/', '%'))) {
      const right = this.parseUnary(evaluate);
      if (evaluate && !this.dryRun) {
        if (op === '*') {
          left = Number(left) * Number(right);
        } else if (op === '/') {
          left = Number(left) / Number(right);
        } else {
          left = Number(left) % Number(right);
        }
      }
    }
    return left;
  }

  private parseUnary(evaluate: boolean): any {
    const op = this.matchOperator('!', '-', '+');
    if (op) {
      const val = this.parseUnary(evaluate);
      if (!evaluate || this.dryRun) {
        return undefined;
      }
      if (op === '!') {
        return !val;
      }
      if (op === '-') {
        return -Number(val);
      }
      return +Number(val);
    }
    return this.parsePostfix(evaluate);
  }

  private parsePostfix(evaluate: boolean): any {
    let value = this.parsePrimary(evaluate);

    while (true) {
      if (this.peek().type === 'dot') {
        this.consume();
        const propToken = this.expect('identifier', 'property name');
        if (BLOCKED_KEYS.has(propToken.value)) {
          throw new Error(`Blocked unsafe property access "${propToken.value}"`);
        }
        if (evaluate && !this.dryRun) {
          if (value !== null && value !== undefined && Object.prototype.hasOwnProperty.call(value, propToken.value)) {
            value = value[propToken.value];
          } else if (
            propToken.value === 'length' &&
            (typeof value === 'string' || Array.isArray(value))
          ) {
            value = value.length;
          } else {
            value = undefined;
          }
        }
        continue;
      }

      if (this.peek().type === 'lbracket') {
        this.consume();
        const index = this.parseTernary(evaluate);
        this.expect('rbracket', '"]"');
        if (evaluate && !this.dryRun) {
          const key = String(index);
          if (BLOCKED_KEYS.has(key)) {
            throw new Error(`Blocked unsafe property access "${key}"`);
          }
          if (value !== null && value !== undefined && Object.prototype.hasOwnProperty.call(value, key)) {
            value = value[index];
          } else {
            value = undefined;
          }
        }
        continue;
      }

      break;
    }

    return value;
  }

  private parsePrimary(evaluate: boolean): any {
    const tok = this.peek();

    if (tok.type === 'number') {
      this.consume();
      return Number(tok.value);
    }

    if (tok.type === 'string') {
      this.consume();
      return tok.value;
    }

    if (tok.type === 'lparen') {
      this.consume();
      const val = this.parseTernary(evaluate);
      this.expect('rparen', '")"');
      return val;
    }

    if (tok.type === 'lbracket') {
      this.consume();
      const items: any[] = [];
      if (this.peek().type !== 'rbracket') {
        items.push(this.parseTernary(evaluate));
        while (this.peek().type === 'comma') {
          this.consume();
          items.push(this.parseTernary(evaluate));
        }
      }
      this.expect('rbracket', '"]"');
      return items;
    }

    if (tok.type === 'identifier') {
      this.consume();

      if (tok.value === 'true') {
        return true;
      }
      if (tok.value === 'false') {
        return false;
      }
      if (tok.value === 'null') {
        return null;
      }
      if (tok.value === 'undefined') {
        return undefined;
      }

      // Function call
      if (this.peek().type === 'lparen') {
        this.consume();
        const args: any[] = [];
        if (this.peek().type !== 'rparen') {
          args.push(this.parseTernary(evaluate));
          while (this.peek().type === 'comma') {
            this.consume();
            args.push(this.parseTernary(evaluate));
          }
        }
        this.expect('rparen', '")"');

        if (!evaluate || this.dryRun) {
          return undefined;
        }
        const fn = this.functions[tok.value];
        if (typeof fn !== 'function') {
          throw new Error(`Unknown function "${tok.value}"`);
        }
        return fn(...args);
      }

      // Variable lookup
      if (!evaluate || this.dryRun) {
        return undefined;
      }
      return Object.prototype.hasOwnProperty.call(this.variables, tok.value) ? this.variables[tok.value] : undefined;
    }

    throw new Error(`Unexpected token "${tok.value || 'EOF'}" at position ${tok.position}`);
  }
}

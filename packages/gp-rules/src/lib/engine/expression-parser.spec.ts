import { GpExpressionEvaluator } from './expression-parser';

describe('GpExpressionEvaluator (CSP-safe AST parser)', () => {
  it('evaluates arithmetic with standard operator precedence and grouping', () => {
    expect(GpExpressionEvaluator.evaluate('2 + 3 * 4')).toBe(14);
    expect(GpExpressionEvaluator.evaluate('(2 + 3) * 4')).toBe(20);
    expect(GpExpressionEvaluator.evaluate('10 - 3 - 2')).toBe(5);
    expect(GpExpressionEvaluator.evaluate('17 % 5')).toBe(2);
    expect(GpExpressionEvaluator.evaluate('-5 + 10')).toBe(5);
  });

  it('evaluates comparisons, logical operators, nullish coalescing, and ternaries', () => {
    const vars = { price: 50, qty: 4, country: 'US', nickname: null, active: true };
    expect(GpExpressionEvaluator.evaluate("price * qty >= 200 && country === 'US'", vars)).toBe(true);
    expect(GpExpressionEvaluator.evaluate("country === 'CA' || qty === 4", vars)).toBe(true);
    expect(GpExpressionEvaluator.evaluate('!active', vars)).toBe(false);
    expect(GpExpressionEvaluator.evaluate("nickname ?? 'Guest'", vars)).toBe('Guest');
    expect(GpExpressionEvaluator.evaluate("qty > 3 ? 'bulk' : 'single'", vars)).toBe('bulk');
  });

  it('supports nested property access, array indexing, and string/array length', () => {
    const vars = {
      user: { profile: { age: 30 }, roles: ['admin', 'editor'] },
      title: 'Hello'
    };
    expect(GpExpressionEvaluator.evaluate('user.profile.age >= 21', vars)).toBe(true);
    expect(GpExpressionEvaluator.evaluate("user.roles[0] === 'admin'", vars)).toBe(true);
    expect(GpExpressionEvaluator.evaluate('user.roles.length === 2 && title.length === 5', vars)).toBe(true);
  });

  it('executes allowlisted helper functions and rejects unknown functions', () => {
    const fns = {
      SUM: (...args: number[]) => args.reduce((a, b) => a + b, 0),
      ROUND: (v: number, d = 0) => Number(v.toFixed(d))
    };
    expect(GpExpressionEvaluator.evaluate('ROUND(SUM(10.125, 4.125), 2)', {}, fns)).toBe(14.25);
    expect(() => GpExpressionEvaluator.evaluate('UNKNOWN(1, 2)', {}, fns)).toThrow(/Unknown function/);
  });

  it('blocks prototype pollution and unsafe global identifiers', () => {
    expect(() => GpExpressionEvaluator.evaluate('window.location')).toThrow(/Blocked unsafe identifier/);
    expect(() => GpExpressionEvaluator.evaluate('constructor')).toThrow(/Blocked unsafe identifier/);
    expect(() => GpExpressionEvaluator.evaluate('user.__proto__', { user: {} })).toThrow(/Blocked unsafe/);
    expect(() => GpExpressionEvaluator.evaluate("user['constructor']", { user: {} })).toThrow(
      /Blocked unsafe property access/
    );
  });

  it('validates expression syntax without executing', () => {
    expect(GpExpressionEvaluator.validate('price * qty > 100').valid).toBe(true);
    expect(GpExpressionEvaluator.validate('price * (qty + 1').valid).toBe(false);
    expect(GpExpressionEvaluator.validate('').valid).toBe(false);
  });
});

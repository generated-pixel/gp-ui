import { GpRuleCondition } from '../types/condition.types';
import { GpConditionEvaluator } from './condition-evaluator';
import { GpRuleContextFactory } from './rule-context';

export type GpDecisionHitPolicy = 'first' | 'all';

export interface GpDecisionRow<TResult = Record<string, any>> {
  id: string;
  description?: string;
  when: GpRuleCondition;
  result: TResult;
}

export interface GpDecisionTableConfig<TResult = Record<string, any>> {
  id: string;
  hitPolicy?: GpDecisionHitPolicy;
  rows: GpDecisionRow<TResult>[];
  defaultResult?: TResult;
}

/**
 * Headless Decision Table evaluator (converged from @generatedpixel/gp-actions into @generatedpixel/gp-rules/core).
 * Evaluates ordered condition rows against a data object using the CSP-safe GpConditionEvaluator.
 */
export class GpDecisionTable<TResult = Record<string, any>> {
  private readonly hitPolicy: GpDecisionHitPolicy;

  constructor(private readonly config: GpDecisionTableConfig<TResult>) {
    this.hitPolicy = config.hitPolicy ?? 'first';
  }

  public evaluate(input: Record<string, any>): TResult[] {
    const context = GpRuleContextFactory.create({ state: input, triggerEvent: 'decision-table' });
    const matches: TResult[] = [];

    for (const row of this.config.rows) {
      if (GpConditionEvaluator.evaluate(row.when, context)) {
        matches.push(row.result);
        if (this.hitPolicy === 'first') {
          return matches;
        }
      }
    }

    if (matches.length === 0 && this.config.defaultResult !== undefined) {
      return [this.config.defaultResult];
    }

    return matches;
  }

  public evaluateFirst(input: Record<string, any>): TResult | undefined {
    return this.evaluate(input)[0];
  }
}

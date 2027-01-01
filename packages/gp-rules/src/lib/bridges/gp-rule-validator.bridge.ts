import { GpValidatorFn, GpValidationError } from '@generatedpixel/gp-ui';
import { GpConditionEvaluator } from '../engine/condition-evaluator';
import { GpRuleCondition } from '../types/condition.types';
import { GpRuleContext } from '../types/context.types';

export interface GpRuleValidationSpec {
  id: string;
  /** Condition that, when TRUE, triggers the validation error */
  invalidWhen: GpRuleCondition;
  message: string;
  /** Optional provider returning current form/model context for cross-field rules */
  getModel?: () => Record<string, any>;
}

/**
 * Bridges @generatedpixel/gp-rules condition evaluation directly into @generatedpixel/gp-ui's GpValidatorFn pipeline.
 */
export function createGpRuleValidator<T = any>(spec: GpRuleValidationSpec): GpValidatorFn<T> {
  return (value: T): GpValidationError | null => {
    const model = spec.getModel ? spec.getModel() : {};
    const state: Record<string, any> = { ...model, value, [spec.id]: value };
    const noop = () => {};
    const ctx: GpRuleContext = {
      state,
      triggerEvent: 'change',
      triggerValue: value,
      get: (fieldName: string) => state[fieldName],
      set: noop,
      patch: noop,
      setVisibility: noop,
      setDisabled: noop,
      setOptions: noop,
      emit: noop
    };

    const isInvalid = GpConditionEvaluator.evaluate(spec.invalidWhen, ctx);
    if (isInvalid) {
      return {
        rule: `gpRule:${spec.id}`,
        message: spec.message
      };
    }
    return null;
  };
}

/**
 * @file core.ts
 * Headless entrypoint for @generatedpixel/gp-rules/core (zero @generatedpixel/gp-ui dependency).
 */

export * from './lib/types/trigger.types';
export * from './lib/types/condition.types';
export * from './lib/types/action.types';
export * from './lib/types/context.types';
export * from './lib/types/rule.types';
export * from './lib/types/schema.types';

export * from './lib/engine/expression-parser';
export * from './lib/engine/condition-evaluator';
export * from './lib/engine/action-executor';
export * from './lib/engine/rule-context';
export * from './lib/engine/rule-engine.service';
export * from './lib/engine/rule-simulator';
export * from './lib/engine/rule-validator';
export * from './lib/engine/decision-table';

export * from './lib/presets/common-rules';
export * from './lib/presets/dependent-dropdown-rules';

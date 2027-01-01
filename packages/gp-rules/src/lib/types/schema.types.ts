export type GpRuleFieldDataType = 'text' | 'number' | 'date' | 'boolean' | 'enum';

/**
 * Typed field schema metadata for GpRuleBuilder to render type-appropriate gp-ui controls and operator sets.
 */
export interface GpRuleFieldSchema {
  name: string;
  label: string;
  type: GpRuleFieldDataType;
  options?: Array<{ label: string; value: any }>;
  placeholder?: string;
}

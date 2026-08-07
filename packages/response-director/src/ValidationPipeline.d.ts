import type { ModelContext, ValidationSummary } from '@aria/contracts';
import type { ValidationRule } from './ValidationRule.js';
export declare class ValidationPipeline {
    private readonly rules;
    constructor(rules: readonly ValidationRule[]);
    execute(text: string, context: ModelContext, validatedAt?: number): ValidationSummary;
    private calculateMetrics;
}

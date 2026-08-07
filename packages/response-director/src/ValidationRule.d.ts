import type { ModelContext, ValidationIssue } from '@aria/contracts';
export interface RuleResult {
    readonly passed: boolean;
    readonly issue?: ValidationIssue;
    readonly metadata?: Record<string, unknown>;
}
export interface ValidationRule {
    readonly name: string;
    validate(text: string, context: ModelContext): RuleResult;
}

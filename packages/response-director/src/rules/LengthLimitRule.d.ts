import type { ModelContext } from '@aria/contracts';
import type { ValidationRule, RuleResult } from '../ValidationRule.js';
export declare class LengthLimitRule implements ValidationRule {
    readonly name = "LengthLimitRule";
    validate(text: string, _context: ModelContext): RuleResult;
}

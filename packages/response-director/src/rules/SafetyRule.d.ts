import type { ModelContext } from '@aria/contracts';
import type { ValidationRule, RuleResult } from '../ValidationRule.js';
export declare class SafetyRule implements ValidationRule {
    readonly name = "SafetyRule";
    private readonly controversyKeywords;
    validate(text: string, _context: ModelContext): RuleResult;
}

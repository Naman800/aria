import type { ModelContext } from '@aria/contracts';
import type { ValidationRule, RuleResult } from '../ValidationRule.js';
export declare class RepetitionRule implements ValidationRule {
    readonly name = "RepetitionRule";
    validate(text: string, _context: ModelContext): RuleResult;
}

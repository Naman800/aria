import type { ModelContext } from '@aria/contracts';
import type { ValidationRule, RuleResult } from '../ValidationRule.js';
export declare class ForbiddenWordsRule implements ValidationRule {
    readonly name = "ForbiddenWordsRule";
    validate(text: string, context: ModelContext): RuleResult;
}

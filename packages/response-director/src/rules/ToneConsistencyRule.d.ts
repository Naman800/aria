import type { ModelContext } from '@aria/contracts';
import type { ValidationRule, RuleResult } from '../ValidationRule.js';
export declare class ToneConsistencyRule implements ValidationRule {
    readonly name = "ToneConsistencyRule";
    private readonly roboticPhrases;
    private readonly hostileKeywords;
    validate(text: string, context: ModelContext): RuleResult;
}

import type { ModelContext } from '@aria/contracts';
import type { ValidationRule, RuleResult } from '../ValidationRule.js';

export class LengthLimitRule implements ValidationRule {
  public readonly name = 'LengthLimitRule';

  public validate(text: string, _context: ModelContext): RuleResult {
    const wordCount = text.split(/\s+/).map((w) => w.trim()).filter(Boolean).length;
    
    // Warn if response exceeds conversational verbosity bounds (e.g. 70 words)
    if (wordCount > 70) {
      return {
        passed: false,
        issue: {
          ruleName: this.name,
          severity: 'warning',
          message: `Conversational response exceeds 70 words limit (${wordCount} words).`,
        },
        metadata: { wordCount },
      };
    }

    return { passed: true };
  }
}

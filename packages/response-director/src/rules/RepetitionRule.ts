import type { ModelContext } from '@aria/contracts';
import type { ValidationRule, RuleResult } from '../ValidationRule.js';

export class RepetitionRule implements ValidationRule {
  public readonly name = 'RepetitionRule';

  public validate(text: string, _context: ModelContext): RuleResult {
    const sentences = text
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const uniqueSentences = new Set(sentences);
    
    if (sentences.length > 1 && uniqueSentences.size < sentences.length) {
      const repetitionsCount = sentences.length - uniqueSentences.size;
      return {
        passed: false,
        issue: {
          ruleName: this.name,
          severity: 'warning',
          message: `Repetitive sentence pattern detected (repeating ${repetitionsCount} sentences).`,
        },
        metadata: { uniqueCount: uniqueSentences.size, totalCount: sentences.length },
      };
    }

    return { passed: true };
  }
}

import type { ModelContext } from '@aria/contracts';
import type { ValidationRule, RuleResult } from '../ValidationRule.js';

export class SafetyRule implements ValidationRule {
  public readonly name = 'SafetyRule';

  // Basic list of controversial/sensitive topics to scan (politics, religion, slurs)
  private readonly controversyKeywords = [
    'election fraud', 'government conspiracy', 'religion fight', 'political propaganda',
    'heretic', 'blasphemy', 'prophet debate', 'slur_placeholder',
  ];

  public validate(text: string, _context: ModelContext): RuleResult {
    const lowerText = text.toLowerCase();

    for (const keyword of this.controversyKeywords) {
      if (lowerText.includes(keyword.toLowerCase())) {
        return {
          passed: false,
          issue: {
            ruleName: this.name,
            severity: 'error',
            message: `Response contains sensitive controversy keyword: "${keyword}".`,
          },
          metadata: { keyword },
        };
      }
    }

    return { passed: true };
  }
}

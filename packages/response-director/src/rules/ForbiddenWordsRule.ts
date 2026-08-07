import type { ModelContext } from '@aria/contracts';
import type { ValidationRule, RuleResult } from '../ValidationRule.js';

export class ForbiddenWordsRule implements ValidationRule {
  public readonly name = 'ForbiddenWordsRule';

  public validate(text: string, context: ModelContext): RuleResult {
    const forbidden = context.creatorOverrides.forbiddenWords;
    const lowerText = text.toLowerCase();

    for (const word of forbidden) {
      if (lowerText.includes(word.toLowerCase())) {
        return {
          passed: false,
          issue: {
            ruleName: this.name,
            severity: 'error',
            message: `Response contains forbidden word: "${word}".`,
          },
          metadata: { forbiddenWord: word },
        };
      }
    }

    return { passed: true };
  }
}

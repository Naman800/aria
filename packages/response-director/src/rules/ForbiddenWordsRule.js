export class ForbiddenWordsRule {
    name = 'ForbiddenWordsRule';
    validate(text, context) {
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

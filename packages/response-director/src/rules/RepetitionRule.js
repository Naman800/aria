export class RepetitionRule {
    name = 'RepetitionRule';
    validate(text, _context) {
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

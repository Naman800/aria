export class LengthLimitRule {
    name = 'LengthLimitRule';
    validate(text, _context) {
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

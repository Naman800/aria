export class SafetyRule {
    name = 'SafetyRule';
    // Basic list of controversial/sensitive topics to scan (politics, religion, slurs)
    controversyKeywords = [
        'election fraud', 'government conspiracy', 'religion fight', 'political propaganda',
        'heretic', 'blasphemy', 'prophet debate', 'slur_placeholder',
    ];
    validate(text, _context) {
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

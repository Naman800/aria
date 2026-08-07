export class ValidationPipeline {
    rules;
    constructor(rules) {
        this.rules = rules;
    }
    execute(text, context, validatedAt = Date.now()) {
        const issues = [];
        let hasErrors = false;
        let hasWarnings = false;
        // Run rules in priority order
        for (const rule of this.rules) {
            const result = rule.validate(text, context);
            if (!result.passed && result.issue) {
                issues.push(result.issue);
                if (result.issue.severity === 'error') {
                    hasErrors = true;
                }
                else if (result.issue.severity === 'warning') {
                    hasWarnings = true;
                }
            }
        }
        // Determine final status
        let status = 'approved';
        if (hasErrors) {
            status = 'rejected';
        }
        else if (hasWarnings) {
            status = 'flagged';
        }
        // Calculate metrics
        const metrics = this.calculateMetrics(text);
        return Object.freeze({
            status,
            issues: Object.freeze(issues),
            metrics,
            validatedAt,
        });
    }
    calculateMetrics(text) {
        const characterCount = text.length;
        const words = text.split(/\s+/).map((w) => w.trim()).filter(Boolean);
        const wordCount = words.length;
        // Repetition calculation
        const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
        const uniqueSentences = new Set(sentences);
        const repetitionScore = sentences.length > 1 ? 1 - (uniqueSentences.size / sentences.length) : 0.0;
        // Hinglish ratio estimation
        const devanagariCount = (text.match(/[\u0900-\u097F]/g) || []).length;
        // High-frequency Hinglish keywords
        const hinglishKeywords = new Set([
            'kya', 'haan', 'yaar', 'baat', 'achha', 'achha', 'batao', 'chal', 'raha', 'nahi',
            'kuch', 'hai', 'saal', 'log', 'kaise', 'kar', 'se', 'ko', 'me', 'hota', 'hai'
        ]);
        let keywordMatches = 0;
        for (const word of words) {
            if (hinglishKeywords.has(word.toLowerCase().replace(/[^a-z]/g, ''))) {
                keywordMatches++;
            }
        }
        // Combine Devanagari (character ratio) and keywords count
        const totalHinglishIndicators = (devanagariCount > 0 ? 3 : 0) + keywordMatches;
        const rawRatio = wordCount > 0 ? totalHinglishIndicators / wordCount : 0.0;
        const hinglishRatio = Math.max(0.0, Math.min(1.0, rawRatio));
        return Object.freeze({
            wordCount,
            characterCount,
            repetitionScore,
            hinglishRatio,
        });
    }
}

export class ExperienceExtractor {
    /**
     * Category classification rules.
     * Observation labels/details are matched against these keywords.
     */
    static CATEGORY_RULES = [
        { keywords: ['joke', 'humor', 'funny', 'laugh', 'haha', 'lol', 'comedy'], category: 'Humor' },
        { keywords: ['timing', 'pacing', 'pace', 'speed', 'slow', 'fast', 'verbose', 'terse'], category: 'Timing' },
        { keywords: ['story', 'narrative', 'tell', 'tale', 'lore'], category: 'Storytelling' },
        { keywords: ['preference', 'prefer', 'like', 'dislike', 'favorite', 'hate'], category: 'Preference' },
        { keywords: ['relationship', 'friend', 'bond', 'connect', 'trust'], category: 'Relationship' },
        { keywords: ['safety', 'danger', 'inappropriate', 'offensive', 'toxic'], category: 'Safety' },
        { keywords: ['creator', 'admin', 'owner', 'config'], category: 'CreatorPreference' },
        { keywords: ['knowledge', 'fact', 'learn', 'info', 'topic'], category: 'Knowledge' },
    ];
    /**
     * Extract experience candidates from conversation observations.
     */
    extract(input) {
        const candidates = [];
        let nextId = 0;
        // ── Extract from strength observations ──────────────────────────────
        for (const obs of input.observations) {
            if (obs.sentiment === 'strength') {
                const category = this.classifyCategory(obs.label, obs.detail);
                candidates.push(Object.freeze({
                    id: `exp-${input.sessionId}-${nextId++}`,
                    title: obs.label,
                    description: `Positive observation: ${obs.detail}`,
                    category,
                    confidence: this.calculateConfidence(obs),
                    importance: 0.6,
                    evidence: obs.detail,
                    sourceConversations: Object.freeze([input.sessionId]),
                }));
            }
        }
        // ── Extract from weakness observations for improvement areas ────────
        for (const obs of input.observations) {
            if (obs.sentiment === 'weakness') {
                const category = this.classifyCategory(obs.label, obs.detail);
                candidates.push(Object.freeze({
                    id: `exp-${input.sessionId}-${nextId++}`,
                    title: `Improvement area: ${obs.label}`,
                    description: `Area for improvement: ${obs.detail}`,
                    category,
                    confidence: this.calculateConfidence(obs),
                    importance: 0.7, // Weaknesses are slightly higher importance to drive improvement
                    evidence: obs.detail,
                    sourceConversations: Object.freeze([input.sessionId]),
                }));
            }
        }
        // ── Extract topic-based knowledge experiences ───────────────────────
        if (input.topicsCovered.length > 0) {
            candidates.push(Object.freeze({
                id: `exp-${input.sessionId}-${nextId++}`,
                title: 'Topics discussed',
                description: `Conversation covered: ${input.topicsCovered.join(', ')}`,
                category: 'Conversation',
                confidence: 0.8,
                importance: 0.4,
                evidence: `${input.topicsCovered.length} distinct topics identified`,
                sourceConversations: Object.freeze([input.sessionId]),
            }));
        }
        return Object.freeze(candidates);
    }
    /**
     * Classify an observation into a LearningCategory using keyword matching.
     */
    classifyCategory(label, detail) {
        const text = `${label} ${detail}`.toLowerCase();
        for (const rule of ExperienceExtractor.CATEGORY_RULES) {
            for (const keyword of rule.keywords) {
                if (text.includes(keyword)) {
                    return rule.category;
                }
            }
        }
        // Default to 'Conversation' if no specific category matches
        return 'Conversation';
    }
    /**
     * Calculate confidence score based on evidence strength.
     */
    calculateConfidence(obs) {
        let confidence = 0.5;
        // More source indices = more evidence = higher confidence
        if (obs.sourceIndices.length > 5) {
            confidence += 0.2;
        }
        else if (obs.sourceIndices.length > 2) {
            confidence += 0.1;
        }
        // Detailed observations are more confident
        if (obs.detail.length > 50) {
            confidence += 0.1;
        }
        return Math.min(1.0, confidence);
    }
}

/**
 * ConversationAnalyzer — Stage 1 of the Reflection Pipeline
 *
 * Scans conversation logs to extract:
 * - Topic flows and transitions
 * - Engagement indicators (questions, exclamations, long exchanges)
 * - Pacing observations (response density, silence gaps)
 * - Strength and weakness moments
 *
 * This component is LLM-independent. It uses deterministic
 * text-analysis heuristics only.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */
export class ConversationAnalyzer {
    /**
     * Engagement indicator keywords.
     * Questions, exclamations, and laughter signals suggest higher engagement.
     */
    static ENGAGEMENT_SIGNALS = [
        '?', '!', 'lol', 'haha', 'lmao', 'nice', 'wow',
        'amazing', 'awesome', 'kya', 'mast', 'badiya', 'sahi',
    ];
    /**
     * Silence/disengagement indicators.
     */
    static DISENGAGEMENT_SIGNALS = [
        'hmm', 'ok', 'k', 'bye', 'boring', 'meh',
    ];
    /**
     * Analyze conversation logs and extract observations.
     */
    analyze(conversationLogs) {
        const observations = [];
        const topicsCovered = [];
        const strengths = [];
        const weaknesses = [];
        if (conversationLogs.length === 0) {
            return Object.freeze({
                observations: Object.freeze([]),
                topicsCovered: Object.freeze([]),
                strengths: Object.freeze([]),
                weaknesses: Object.freeze([]),
                totalMessages: 0,
            });
        }
        // ── Engagement scanning ─────────────────────────────────────────────
        const engagementCounts = this.countSignals(conversationLogs, ConversationAnalyzer.ENGAGEMENT_SIGNALS);
        const disengagementCounts = this.countSignals(conversationLogs, ConversationAnalyzer.DISENGAGEMENT_SIGNALS);
        if (engagementCounts.total > conversationLogs.length * 0.3) {
            const obs = {
                label: 'High engagement',
                detail: `Detected ${engagementCounts.total} engagement signals across ${conversationLogs.length} messages.`,
                sourceIndices: engagementCounts.indices,
                sentiment: 'strength',
            };
            observations.push(obs);
            strengths.push('High viewer engagement detected');
        }
        if (disengagementCounts.total > conversationLogs.length * 0.2) {
            const obs = {
                label: 'Disengagement detected',
                detail: `Detected ${disengagementCounts.total} disengagement signals.`,
                sourceIndices: disengagementCounts.indices,
                sentiment: 'weakness',
            };
            observations.push(obs);
            weaknesses.push('Viewer disengagement observed in conversation');
        }
        // ── Topic extraction ────────────────────────────────────────────────
        const topics = this.extractTopics(conversationLogs);
        topicsCovered.push(...topics);
        if (topics.length > 0) {
            observations.push({
                label: 'Topic coverage',
                detail: `Covered topics: ${topics.join(', ')}`,
                sourceIndices: [],
                sentiment: 'neutral',
            });
        }
        // ── Pacing analysis ─────────────────────────────────────────────────
        const avgLength = conversationLogs.reduce((sum, msg) => sum + msg.length, 0) / conversationLogs.length;
        if (avgLength > 300) {
            weaknesses.push('Responses may be too verbose');
            observations.push({
                label: 'Verbose responses',
                detail: `Average message length: ${Math.round(avgLength)} chars.`,
                sourceIndices: [],
                sentiment: 'weakness',
            });
        }
        else if (avgLength < 20) {
            weaknesses.push('Responses may be too terse');
            observations.push({
                label: 'Terse responses',
                detail: `Average message length: ${Math.round(avgLength)} chars.`,
                sourceIndices: [],
                sentiment: 'weakness',
            });
        }
        return Object.freeze({
            observations: Object.freeze(observations),
            topicsCovered: Object.freeze(topicsCovered),
            strengths: Object.freeze(strengths),
            weaknesses: Object.freeze(weaknesses),
            totalMessages: conversationLogs.length,
        });
    }
    /**
     * Count signal keyword occurrences across all log entries.
     */
    countSignals(logs, signals) {
        let total = 0;
        const indices = [];
        for (let i = 0; i < logs.length; i++) {
            const lower = logs[i].toLowerCase();
            for (const signal of signals) {
                if (lower.includes(signal)) {
                    total++;
                    if (!indices.includes(i)) {
                        indices.push(i);
                    }
                    break;
                }
            }
        }
        return { total, indices };
    }
    /**
     * Extract topic keywords from conversation using simple heuristic word frequency.
     * Returns the top-N most frequent non-trivial words.
     */
    extractTopics(logs, topN = 5) {
        const stopWords = new Set([
            'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been',
            'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
            'would', 'could', 'should', 'may', 'might', 'shall', 'can',
            'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him',
            'her', 'us', 'them', 'my', 'your', 'his', 'its', 'our',
            'their', 'this', 'that', 'these', 'those', 'and', 'but',
            'or', 'not', 'no', 'so', 'if', 'then', 'of', 'in', 'on',
            'at', 'to', 'for', 'with', 'from', 'by', 'about', 'as',
            'into', 'like', 'just', 'also', 'than', 'very', 'too',
            'what', 'how', 'when', 'where', 'why', 'who', 'which',
            // Common Hinglish stop words
            'hai', 'ho', 'hain', 'ka', 'ki', 'ke', 'ko', 'se', 'me',
            'ye', 'wo', 'kya', 'aur', 'par', 'bhi', 'nahi', 'toh',
            'na', 'hi', 'ek', 'jo', 'ya',
        ]);
        const freq = new Map();
        for (const log of logs) {
            const words = log
                .toLowerCase()
                .replace(/[^a-z\u0900-\u097F\s]/g, '')
                .split(/\s+/)
                .filter((w) => w.length > 2 && !stopWords.has(w));
            for (const word of words) {
                freq.set(word, (freq.get(word) ?? 0) + 1);
            }
        }
        return [...freq.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, topN)
            .map(([word]) => word);
    }
}

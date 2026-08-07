export class RelevanceScorer {
    weights;
    constructor(weights) {
        this.weights = weights;
    }
    /**
     * Calculates dynamic relevance score for a record.
     * Score = Content Match * contentWeight + Importance * importanceWeight + Recency * recencyWeight
     */
    calculateScore(record, searchString = '', timestamp = Date.now()) {
        // 1. Content match score: basic keyword matching for now (0.0 or 1.0)
        let contentMatch = 0.0;
        if (searchString) {
            const lowerSearch = searchString.toLowerCase();
            if (record.content.toLowerCase().includes(lowerSearch)) {
                contentMatch = 1.0;
            }
            else {
                // partial tag overlap check
                const hasTag = record.tags.some((t) => lowerSearch.includes(t.toLowerCase()));
                if (hasTag)
                    contentMatch = 0.5;
            }
        }
        else {
            contentMatch = 0.5; // Neutral content match if no query string is passed
        }
        // 2. Recency score: decay over time elapsed (1.0 at age 0, decays exponentially)
        const ageSeconds = Math.max(0, (timestamp - record.updatedAt) / 1000);
        // Half life of 1 hour (3600 seconds) for decay rate scaling
        const recency = Math.exp(-ageSeconds / 3600);
        // 3. Importance score
        const importance = record.importance;
        // 4. Combine based on RetrievalWeights configuration
        const score = contentMatch * this.weights.content +
            importance * this.weights.importance +
            recency * this.weights.recency;
        return Number(score.toFixed(4));
    }
}

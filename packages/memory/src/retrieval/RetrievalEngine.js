import { RelevanceScorer } from './RelevanceScorer.js';
import { DEFAULT_RETRIEVAL_WEIGHTS } from '../config/RetrievalWeights.js';
export class RetrievalEngine {
    repository;
    weights;
    scorer;
    constructor(repository, options = {}) {
        this.repository = repository;
        this.weights = options.weights ?? DEFAULT_RETRIEVAL_WEIGHTS;
        this.scorer = new RelevanceScorer(this.weights);
    }
    /**
     * Performs relevance ranking query and returns sorted lists.
     */
    async retrieve(query, timestamp = Date.now()) {
        // 1. Fetch matching candidate records from store
        const candidates = await this.repository.findRecords({
            type: query.type,
            tags: query.tags,
        });
        const results = [];
        // 2. Score candidates dynamically
        for (const record of candidates) {
            const score = this.scorer.calculateScore(record, query.searchString, timestamp);
            // Track metadata access metrics
            const updatedRecord = {
                ...record,
                lastAccessedAt: timestamp,
                accessCount: record.accessCount + 1,
            };
            await this.repository.addRecord(updatedRecord);
            results.push({
                record: Object.freeze({
                    ...updatedRecord,
                    tags: Object.freeze([...updatedRecord.tags]),
                }),
                score,
            });
        }
        // 3. Sort by relevance score descending
        results.sort((a, b) => b.score - a.score);
        if (query.limit !== undefined) {
            return Object.freeze(results.slice(0, query.limit));
        }
        return Object.freeze(results);
    }
}

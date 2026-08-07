import type { MemoryRecord } from '@aria/contracts';
import type { RetrievalWeights } from '../config/RetrievalWeights.js';
export declare class RelevanceScorer {
    private readonly weights;
    constructor(weights: RetrievalWeights);
    /**
     * Calculates dynamic relevance score for a record.
     * Score = Content Match * contentWeight + Importance * importanceWeight + Recency * recencyWeight
     */
    calculateScore(record: MemoryRecord, searchString?: string, timestamp?: number): number;
}

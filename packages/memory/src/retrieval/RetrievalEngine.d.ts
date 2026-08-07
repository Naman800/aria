import type { MemoryQuery, RetrievalResult } from '../types.js';
import type { MemoryRepository } from '../store/MemoryRepository.js';
import { type RetrievalWeights } from '../config/RetrievalWeights.js';
export interface RetrievalEngineOptions {
    weights?: RetrievalWeights;
}
export declare class RetrievalEngine {
    private readonly repository;
    private readonly weights;
    private readonly scorer;
    constructor(repository: MemoryRepository, options?: RetrievalEngineOptions);
    /**
     * Performs relevance ranking query and returns sorted lists.
     */
    retrieve(query: MemoryQuery, timestamp?: number): Promise<readonly RetrievalResult[]>;
}

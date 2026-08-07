import type { ModelContext, MemoryRecord } from '@aria/contracts';
import { MemoryRepository } from './store/MemoryRepository.js';
import { RetrievalEngine } from './retrieval/RetrievalEngine.js';
import { MemoryDecayer } from './lifecycle/MemoryDecayer.js';
import type { RetrievalResult } from './types.js';
export interface MemorySystemOptions {
    repository?: MemoryRepository;
}
export declare class MemorySystem {
    private readonly repository;
    private readonly retrievalEngine;
    private readonly decayer;
    constructor(options?: MemorySystemOptions);
    /**
     * Helper method optimized for Context Builder.
     * Auto-extracts search context parameters from ModelContext.
     */
    retrieveRelevantMemories(context: ModelContext, limit?: number, timestamp?: number): Promise<readonly RetrievalResult[]>;
    /**
     * Classifies text, assigns metadata, and stores memory records.
     */
    addMemory(content: string, importance?: number, tags?: string[], source?: string, timestamp?: number): Promise<MemoryRecord>;
    getRepository(): MemoryRepository;
    getRetrievalEngine(): RetrievalEngine;
    getDecayer(): MemoryDecayer;
}
export declare const memorySystem: MemorySystem;

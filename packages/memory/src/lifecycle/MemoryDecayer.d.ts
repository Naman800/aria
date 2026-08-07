import type { MemoryRepository } from '../store/MemoryRepository.js';
export declare class MemoryDecayer {
    private readonly repository;
    constructor(repository: MemoryRepository);
    /**
     * Run forgetting curves decay loop on all records in store.
     * Evicts records whose importance score drops below the threshold (e.g. 0.1).
     */
    decayAll(decayFactor?: number, threshold?: number): Promise<void>;
}

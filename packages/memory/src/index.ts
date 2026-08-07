export { MemorySystem, type MemorySystemOptions } from './MemorySystem.js';
export { MemoryRepository } from './store/MemoryRepository.js';
export { InMemoryStore } from './store/InMemoryStore.js';
export type { IMemoryStore } from './store/IMemoryStore.js';
export { RetrievalEngine } from './retrieval/RetrievalEngine.js';
export { RelevanceScorer } from './retrieval/RelevanceScorer.js';
export { MemoryClassifier, memoryClassifier } from './lifecycle/MemoryClassifier.js';
export { MemoryUpdater, memoryUpdater } from './lifecycle/MemoryUpdater.js';
export { MemoryDecayer } from './lifecycle/MemoryDecayer.js';
export { DEFAULT_RETRIEVAL_WEIGHTS, type RetrievalWeights } from './config/RetrievalWeights.js';
export type { MemoryQuery, RetrievalResult } from './types.js';

// Re-export contract types from @aria/contracts for easy consumer access
export type { MemoryRecord, MemoryType } from '@aria/contracts';

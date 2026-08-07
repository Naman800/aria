import { MemoryRepository } from './store/MemoryRepository.js';
import { InMemoryStore } from './store/InMemoryStore.js';
import { RetrievalEngine } from './retrieval/RetrievalEngine.js';
import { memoryClassifier } from './lifecycle/MemoryClassifier.js';
import { MemoryDecayer } from './lifecycle/MemoryDecayer.js';
export class MemorySystem {
    repository;
    retrievalEngine;
    decayer;
    constructor(options = {}) {
        this.repository = options.repository ?? new MemoryRepository(new InMemoryStore());
        this.retrievalEngine = new RetrievalEngine(this.repository);
        this.decayer = new MemoryDecayer(this.repository);
    }
    /**
     * Helper method optimized for Context Builder.
     * Auto-extracts search context parameters from ModelContext.
     */
    async retrieveRelevantMemories(context, limit = 5, timestamp = Date.now()) {
        const activeTopic = context.characterState.streamContext.currentTopic || '';
        const currentEmotion = context.characterState.emotion.currentEmotion;
        // Retrieve memories matching active topic or emotion tags
        return this.retrievalEngine.retrieve({
            searchString: activeTopic,
            tags: [activeTopic, currentEmotion].filter(Boolean),
            limit,
        }, timestamp);
    }
    /**
     * Classifies text, assigns metadata, and stores memory records.
     */
    async addMemory(content, importance = 0.5, tags = [], source = 'chat', timestamp = Date.now()) {
        const id = `mem-${Math.random().toString(36).substr(2, 9)}`;
        const type = memoryClassifier.classify(content);
        const record = Object.freeze({
            id,
            type,
            content,
            importance,
            confidence: 1.0,
            createdAt: timestamp,
            updatedAt: timestamp,
            lastAccessedAt: timestamp,
            accessCount: 0,
            source,
            tags: Object.freeze([...tags]),
        });
        await this.repository.addRecord(record);
        return record;
    }
    getRepository() {
        return this.repository;
    }
    getRetrievalEngine() {
        return this.retrievalEngine;
    }
    getDecayer() {
        return this.decayer;
    }
}
export const memorySystem = new MemorySystem();

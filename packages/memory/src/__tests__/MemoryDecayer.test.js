import { describe, it, expect } from 'vitest';
import { InMemoryStore } from '../store/InMemoryStore.js';
import { MemoryRepository } from '../store/MemoryRepository.js';
import { MemoryDecayer } from '../lifecycle/MemoryDecayer.js';
describe('MemoryDecayer forgetting logic', () => {
    it('decays record importance and evicts records below threshold limits', async () => {
        const store = new InMemoryStore();
        const repo = new MemoryRepository(store);
        const decayer = new MemoryDecayer(repo);
        const normalRecord = {
            id: 'normal-1',
            type: 'preference',
            content: 'I love indie retro games.',
            importance: 0.12, // close to threshold 0.1
            confidence: 1.0,
            createdAt: 1000,
            updatedAt: 1000,
            lastAccessedAt: 1000,
            accessCount: 1,
            tags: [],
            source: 'chat',
        };
        const permanentCreatorRecord = {
            id: 'creator-1',
            type: 'creator', // protected type
            content: 'Never talk about religion.',
            importance: 0.05, // below threshold 0.1
            confidence: 1.0,
            createdAt: 1000,
            updatedAt: 1000,
            lastAccessedAt: 1000,
            accessCount: 1,
            tags: [],
            source: 'creator-safe',
        };
        await repo.addRecord(normalRecord);
        await repo.addRecord(permanentCreatorRecord);
        // Apply linear decay of 0.05. Normal record drops to 0.07 (which is < threshold 0.1) and is evicted.
        // Creator record has type 'creator' so it is protected and remains.
        await decayer.decayAll(0.05, 0.1);
        const all = await repo.getAllRecords();
        expect(all.length).toBe(1);
        expect(all[0].id).toBe('creator-1'); // creator record preserved!
    });
});

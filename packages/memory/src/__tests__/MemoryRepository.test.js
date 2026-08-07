import { describe, it, expect } from 'vitest';
import { InMemoryStore } from '../store/InMemoryStore.js';
import { MemoryRepository } from '../store/MemoryRepository.js';
describe('MemoryRepository & InMemoryStore CRUD operations', () => {
    it('saves, retrieves, and deletes memory records', async () => {
        const store = new InMemoryStore();
        const repo = new MemoryRepository(store);
        const record = {
            id: 'test-1',
            type: 'preference',
            content: 'Viewer enjoys indie retro games.',
            importance: 0.8,
            confidence: 0.9,
            createdAt: 1000,
            updatedAt: 1000,
            lastAccessedAt: 1000,
            accessCount: 1,
            tags: ['retro', 'viewer-interest'],
            source: 'chat',
        };
        await repo.addRecord(record);
        const retrieved = await repo.getRecord('test-1');
        expect(retrieved).toBeDefined();
        expect(retrieved?.content).toBe(record.content);
        const queryResult = await repo.findRecords({ type: 'preference', tags: ['retro'] });
        expect(queryResult.length).toBe(1);
        await repo.removeRecord('test-1');
        const missing = await repo.getRecord('test-1');
        expect(missing).toBeUndefined();
    });
});

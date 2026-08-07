import type { MemoryRecord } from '@aria/contracts';
import type { MemoryQuery } from '../types.js';
import type { IMemoryStore } from './IMemoryStore.js';
export declare class InMemoryStore implements IMemoryStore {
    private readonly records;
    save(record: MemoryRecord): Promise<void>;
    get(id: string): Promise<MemoryRecord | undefined>;
    query(query: MemoryQuery): Promise<readonly MemoryRecord[]>;
    delete(id: string): Promise<void>;
    listAll(): Promise<readonly MemoryRecord[]>;
}

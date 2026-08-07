import type { MemoryRecord } from '@aria/contracts';
import type { IMemoryStore } from './IMemoryStore.js';
import type { MemoryQuery } from '../types.js';
export declare class MemoryRepository {
    private readonly store;
    constructor(store: IMemoryStore);
    addRecord(record: MemoryRecord): Promise<void>;
    getRecord(id: string): Promise<MemoryRecord | undefined>;
    findRecords(query: MemoryQuery): Promise<readonly MemoryRecord[]>;
    removeRecord(id: string): Promise<void>;
    getAllRecords(): Promise<readonly MemoryRecord[]>;
}

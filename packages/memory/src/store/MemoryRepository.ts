import type { MemoryRecord } from '@aria/contracts';
import type { IMemoryStore } from './IMemoryStore.js';
import type { MemoryQuery } from '../types.js';

export class MemoryRepository {
  constructor(private readonly store: IMemoryStore) {}

  public async addRecord(record: MemoryRecord): Promise<void> {
    await this.store.save(record);
  }

  public async getRecord(id: string): Promise<MemoryRecord | undefined> {
    return this.store.get(id);
  }

  public async findRecords(query: MemoryQuery): Promise<readonly MemoryRecord[]> {
    return this.store.query(query);
  }

  public async removeRecord(id: string): Promise<void> {
    await this.store.delete(id);
  }

  public async getAllRecords(): Promise<readonly MemoryRecord[]> {
    return this.store.listAll();
  }
}

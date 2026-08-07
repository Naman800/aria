import type { MemoryRecord } from '@aria/contracts';
import type { MemoryQuery } from '../types.js';
import type { IMemoryStore } from './IMemoryStore.js';

export class InMemoryStore implements IMemoryStore {
  private readonly records = new Map<string, MemoryRecord>();

  public async save(record: MemoryRecord): Promise<void> {
    this.records.set(record.id, record);
  }

  public async get(id: string): Promise<MemoryRecord | undefined> {
    return this.records.get(id);
  }

  public async query(query: MemoryQuery): Promise<readonly MemoryRecord[]> {
    let list = Array.from(this.records.values());

    if (query.type) {
      list = list.filter((r) => r.type === query.type);
    }

    if (query.tags && query.tags.length > 0) {
      list = list.filter((r) => query.tags!.every((t) => r.tags.includes(t)));
    }

    if (query.searchString) {
      const term = query.searchString.toLowerCase();
      list = list.filter((r) => r.content.toLowerCase().includes(term));
    }

    if (query.limit !== undefined) {
      list = list.slice(0, query.limit);
    }

    return Object.freeze(list.map((r) => Object.freeze({ ...r, tags: Object.freeze([...r.tags]) })));
  }

  public async delete(id: string): Promise<void> {
    this.records.delete(id);
  }

  public async listAll(): Promise<readonly MemoryRecord[]> {
    return Object.freeze(
      Array.from(this.records.values()).map((r) =>
        Object.freeze({ ...r, tags: Object.freeze([...r.tags]) }),
      ),
    );
  }
}

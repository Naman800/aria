export class InMemoryStore {
    records = new Map();
    async save(record) {
        this.records.set(record.id, record);
    }
    async get(id) {
        return this.records.get(id);
    }
    async query(query) {
        let list = Array.from(this.records.values());
        if (query.type) {
            list = list.filter((r) => r.type === query.type);
        }
        if (query.tags && query.tags.length > 0) {
            list = list.filter((r) => query.tags.every((t) => r.tags.includes(t)));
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
    async delete(id) {
        this.records.delete(id);
    }
    async listAll() {
        return Object.freeze(Array.from(this.records.values()).map((r) => Object.freeze({ ...r, tags: Object.freeze([...r.tags]) })));
    }
}

export class MemoryRepository {
    store;
    constructor(store) {
        this.store = store;
    }
    async addRecord(record) {
        await this.store.save(record);
    }
    async getRecord(id) {
        return this.store.get(id);
    }
    async findRecords(query) {
        return this.store.query(query);
    }
    async removeRecord(id) {
        await this.store.delete(id);
    }
    async getAllRecords() {
        return this.store.listAll();
    }
}

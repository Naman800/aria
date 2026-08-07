export class MemoryDecayer {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    /**
     * Run forgetting curves decay loop on all records in store.
     * Evicts records whose importance score drops below the threshold (e.g. 0.1).
     */
    async decayAll(decayFactor = 0.05, threshold = 0.1) {
        const allRecords = await this.repository.getAllRecords();
        for (const record of allRecords) {
            // Creator boundary directives never decay
            if (record.type === 'creator')
                continue;
            // Apply linear decay offset
            const newImportance = Math.max(0.0, record.importance - decayFactor);
            if (newImportance < threshold) {
                // Evicted/Purged due to forgetting curves limits
                await this.repository.removeRecord(record.id);
            }
            else {
                await this.repository.addRecord(Object.freeze({
                    ...record,
                    importance: Number(newImportance.toFixed(4)),
                    tags: Object.freeze([...record.tags]),
                }));
            }
        }
    }
}

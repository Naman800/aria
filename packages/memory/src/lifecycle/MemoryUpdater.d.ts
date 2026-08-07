import type { MemoryRecord } from '@aria/contracts';
export declare class MemoryUpdater {
    /**
     * Merges a new details text and updates confidence indicators.
     */
    update(existing: MemoryRecord, newContent: string, timestamp?: number): MemoryRecord;
}
export declare const memoryUpdater: MemoryUpdater;

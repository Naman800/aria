import type { MemoryRecord, MemoryType } from '@aria/contracts';
export interface MemoryQuery {
    readonly type?: MemoryType;
    readonly tags?: readonly string[];
    readonly limit?: number;
    readonly searchString?: string;
}
export interface RetrievalResult {
    readonly record: MemoryRecord;
    readonly score: number;
}

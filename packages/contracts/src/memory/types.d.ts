export type MemoryType = 'working' | 'conversation' | 'episodic' | 'semantic' | 'preference' | 'relationship' | 'goal' | 'creator' | 'experience' | 'knowledge';
export interface MemoryRecord {
    readonly id: string;
    readonly type: MemoryType;
    readonly content: string;
    readonly importance: number;
    readonly confidence: number;
    readonly createdAt: number;
    readonly updatedAt: number;
    readonly lastAccessedAt: number;
    readonly accessCount: number;
    readonly expiresAt?: number;
    readonly embeddingId?: string;
    readonly source: string;
    readonly tags: readonly string[];
}

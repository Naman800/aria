export type MemoryType =
  | 'working'
  | 'conversation'
  | 'episodic'
  | 'semantic'
  | 'preference'
  | 'relationship'
  | 'goal'
  | 'creator'
  | 'experience'
  | 'knowledge';

export interface MemoryRecord {
  readonly id: string;
  readonly type: MemoryType;
  readonly content: string;
  readonly importance: number; // 0.0 to 1.0
  readonly confidence: number; // 0.0 to 1.0
  
  readonly createdAt: number;
  readonly updatedAt: number;
  readonly lastAccessedAt: number;
  readonly accessCount: number;
  readonly expiresAt?: number;
  readonly embeddingId?: string;

  readonly source: string;
  readonly tags: readonly string[];
}

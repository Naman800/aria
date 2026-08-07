import type { MemoryRecord } from '@aria/contracts';

export class MemoryUpdater {
  /**
   * Merges a new details text and updates confidence indicators.
   */
  public update(existing: MemoryRecord, newContent: string, timestamp = Date.now()): MemoryRecord {
    const updatedContent = `${existing.content} | Updated: ${newContent}`;
    
    return Object.freeze({
      ...existing,
      content: updatedContent,
      confidence: Math.min(1.0, existing.confidence + 0.05), // slightly higher confidence on repetition reinforcement
      updatedAt: timestamp,
      tags: Object.freeze([...existing.tags]),
    });
  }
}
export const memoryUpdater = new MemoryUpdater();

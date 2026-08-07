import type { ModelContext, MemoryRecord, MemoryType } from '@aria/contracts';
import { MemoryRepository } from './store/MemoryRepository.js';
import { InMemoryStore } from './store/InMemoryStore.js';
import { RetrievalEngine } from './retrieval/RetrievalEngine.js';
import { memoryClassifier } from './lifecycle/MemoryClassifier.js';
import { MemoryDecayer } from './lifecycle/MemoryDecayer.js';
import type { RetrievalResult } from './types.js';

export interface MemorySystemOptions {
  repository?: MemoryRepository;
}

export class MemorySystem {
  private readonly repository: MemoryRepository;
  private readonly retrievalEngine: RetrievalEngine;
  private readonly decayer: MemoryDecayer;

  constructor(options: MemorySystemOptions = {}) {
    this.repository = options.repository ?? new MemoryRepository(new InMemoryStore());
    this.retrievalEngine = new RetrievalEngine(this.repository);
    this.decayer = new MemoryDecayer(this.repository);
  }

  /**
   * Helper method optimized for Context Builder.
   * Auto-extracts search context parameters from ModelContext.
   */
  public async retrieveRelevantMemories(
    context: ModelContext,
    limit = 5,
    timestamp = Date.now(),
  ): Promise<readonly RetrievalResult[]> {
    const activeTopic = context.characterState.streamContext.currentTopic || '';
    const currentEmotion = context.characterState.emotion.currentEmotion;

    // Retrieve memories matching active topic or emotion tags
    return this.retrievalEngine.retrieve(
      {
        searchString: activeTopic,
        tags: [activeTopic, currentEmotion].filter(Boolean),
        limit,
      },
      timestamp,
    );
  }

  /**
   * Classifies text, assigns metadata, and stores memory records.
   */
  public async addMemory(
    content: string,
    importance = 0.5,
    tags: string[] = [],
    source = 'chat',
    timestamp = Date.now(),
  ): Promise<MemoryRecord> {
    const id = `mem-${Math.random().toString(36).substr(2, 9)}`;
    const type = memoryClassifier.classify(content);

    const record: MemoryRecord = Object.freeze({
      id,
      type,
      content,
      importance,
      confidence: 1.0,
      createdAt: timestamp,
      updatedAt: timestamp,
      lastAccessedAt: timestamp,
      accessCount: 0,
      source,
      tags: Object.freeze([...tags]),
    });

    await this.repository.addRecord(record);
    return record;
  }

  public getRepository(): MemoryRepository {
    return this.repository;
  }

  public getRetrievalEngine(): RetrievalEngine {
    return this.retrievalEngine;
  }

  public getDecayer(): MemoryDecayer {
    return this.decayer;
  }
}
export const memorySystem = new MemorySystem();

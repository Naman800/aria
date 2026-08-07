import type { MemoryRecord } from '@aria/contracts';
import type { MemoryQuery, RetrievalResult } from '../types.js';
import type { MemoryRepository } from '../store/MemoryRepository.js';
import { RelevanceScorer } from './RelevanceScorer.js';
import { DEFAULT_RETRIEVAL_WEIGHTS, type RetrievalWeights } from '../config/RetrievalWeights.js';

export interface RetrievalEngineOptions {
  weights?: RetrievalWeights;
}

export class RetrievalEngine {
  private readonly weights: RetrievalWeights;
  private readonly scorer: RelevanceScorer;

  constructor(
    private readonly repository: MemoryRepository,
    options: RetrievalEngineOptions = {},
  ) {
    this.weights = options.weights ?? DEFAULT_RETRIEVAL_WEIGHTS;
    this.scorer = new RelevanceScorer(this.weights);
  }

  /**
   * Performs relevance ranking query and returns sorted lists.
   */
  public async retrieve(query: MemoryQuery, timestamp = Date.now()): Promise<readonly RetrievalResult[]> {
    // 1. Fetch matching candidate records from store
    const candidates = await this.repository.findRecords({
      type: query.type,
      tags: query.tags,
    });

    const results: RetrievalResult[] = [];

    // 2. Score candidates dynamically
    for (const record of candidates) {
      const score = this.scorer.calculateScore(record, query.searchString, timestamp);
      
      // Track metadata access metrics
      const updatedRecord: MemoryRecord = {
        ...record,
        lastAccessedAt: timestamp,
        accessCount: record.accessCount + 1,
      };
      await this.repository.addRecord(updatedRecord);

      results.push({
        record: Object.freeze({
          ...updatedRecord,
          tags: Object.freeze([...updatedRecord.tags]),
        }),
        score,
      });
    }

    // 3. Sort by relevance score descending
    results.sort((a, b) => b.score - a.score);

    if (query.limit !== undefined) {
      return Object.freeze(results.slice(0, query.limit));
    }

    return Object.freeze(results);
  }
}

export interface RetrievalWeights {
  readonly content: number;
  readonly importance: number;
  readonly recency: number;
  readonly relationship: number;
  readonly emotion: number;
}

export const DEFAULT_RETRIEVAL_WEIGHTS: RetrievalWeights = Object.freeze({
  content: 0.5,
  importance: 0.2,
  recency: 0.1,
  relationship: 0.1,
  emotion: 0.1
});
export const RELATIONSHIP_WEIGHTS: RetrievalWeights = Object.freeze({
  content: 0.2,
  importance: 0.2,
  recency: 0.1,
  relationship: 0.5,
  emotion: 0.0
});

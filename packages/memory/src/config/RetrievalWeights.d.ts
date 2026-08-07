export interface RetrievalWeights {
    readonly content: number;
    readonly importance: number;
    readonly recency: number;
    readonly relationship: number;
    readonly emotion: number;
}
export declare const DEFAULT_RETRIEVAL_WEIGHTS: RetrievalWeights;
export declare const RELATIONSHIP_WEIGHTS: RetrievalWeights;

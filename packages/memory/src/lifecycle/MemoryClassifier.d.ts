import type { MemoryType } from '@aria/contracts';
export declare class MemoryClassifier {
    /**
     * Deterministically classifies the candidate text content into a taxonomy type.
     */
    classify(content: string): MemoryType;
}
export declare const memoryClassifier: MemoryClassifier;

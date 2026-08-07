import type { ModelContext, ContextBuilderInput } from '@aria/contracts';
/**
 * ContextBuilder — Pure state assembly manager.
 *
 * Design constraints:
 *   1. Zero Event Bus/I/O side-effects.
 *   2. Outputs a single unified, deeply frozen ModelContext snapshot.
 *   3. Completely independent of LLM prompt templates or dialogue formats.
 *   4. Fully deterministic (accepts custom timestamp parameter overrides).
 *   5. Highly optimized (resolves in <0.05ms).
 *
 * Implements:
 *   - 06_Runtime/Runtime_Architecture.md §4 (Assembles state contexts)
 *   - Sprint 6 Architectural Decisions (deep freezing, strict package boundaries)
 */
export declare class ContextBuilder {
    /**
     * Deterministically assembles the unified ModelContext snapshot.
     * Enforces deep immutability using recursive Object.freeze.
     *
     * @param input - The collection of snapshots.
     * @param timestamp - Optional clock override. Defaults to Date.now().
     */
    assembleContext(input: ContextBuilderInput, timestamp?: number): Readonly<ModelContext>;
}

/**
 * PatternDetector — Stage 2 of the Reflection Pipeline
 *
 * Correlates recurring interaction signals across conversation observations.
 * Produces PatternCandidate records that evolve over time — each pattern
 * has temporal markers (firstObserved, lastObserved) and a strength score.
 *
 * This component is LLM-independent and deterministic.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */
import type { PatternCandidate } from '@aria/contracts';
/**
 * Minimal input structure for pattern detection.
 */
export interface PatternInput {
    readonly topicsCovered: readonly string[];
    readonly strengths: readonly string[];
    readonly weaknesses: readonly string[];
    readonly totalMessages: number;
    readonly timestamp: number;
}
export declare class PatternDetector {
    /**
     * Minimum frequency threshold for a topic to become a pattern.
     */
    private static readonly MIN_FREQUENCY;
    /**
     * Detect recurring patterns from analysis results.
     *
     * @param inputs - Array of analysis summaries across multiple sessions or conversations
     * @param existingPatterns - Previously detected patterns to update/strengthen
     */
    detect(inputs: readonly PatternInput[], existingPatterns?: readonly PatternCandidate[]): readonly PatternCandidate[];
}

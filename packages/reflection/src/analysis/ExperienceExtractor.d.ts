/**
 * ExperienceExtractor — Stage 3 of the Reflection Pipeline
 *
 * Distills behavioral techniques and skill observations from conversation
 * analysis into ExperienceCandidate records. Each candidate includes
 * evidence, source tracing, and a confidence score.
 *
 * This component is LLM-independent and deterministic.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */
import type { ExperienceCandidate } from '@aria/contracts';
import type { ConversationObservation } from './ConversationAnalyzer.js';
/**
 * Input structure for the ExperienceExtractor.
 */
export interface ExtractionInput {
    readonly sessionId: string;
    readonly observations: readonly ConversationObservation[];
    readonly topicsCovered: readonly string[];
    readonly strengths: readonly string[];
    readonly weaknesses: readonly string[];
}
export declare class ExperienceExtractor {
    /**
     * Category classification rules.
     * Observation labels/details are matched against these keywords.
     */
    private static readonly CATEGORY_RULES;
    /**
     * Extract experience candidates from conversation observations.
     */
    extract(input: ExtractionInput): readonly ExperienceCandidate[];
    /**
     * Classify an observation into a LearningCategory using keyword matching.
     */
    private classifyCategory;
    /**
     * Calculate confidence score based on evidence strength.
     */
    private calculateConfidence;
}

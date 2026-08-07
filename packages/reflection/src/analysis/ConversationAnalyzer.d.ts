/**
 * ConversationAnalyzer — Stage 1 of the Reflection Pipeline
 *
 * Scans conversation logs to extract:
 * - Topic flows and transitions
 * - Engagement indicators (questions, exclamations, long exchanges)
 * - Pacing observations (response density, silence gaps)
 * - Strength and weakness moments
 *
 * This component is LLM-independent. It uses deterministic
 * text-analysis heuristics only.
 *
 * Implements: Sprint 11 — Reflection Engine Specification
 */
/**
 * A single observation extracted from conversation analysis.
 */
export interface ConversationObservation {
    /** Brief label for the observation */
    readonly label: string;
    /** Detailed description */
    readonly detail: string;
    /** Indices into the original log array */
    readonly sourceIndices: readonly number[];
    /** Whether this observation represents a strength or weakness */
    readonly sentiment: 'strength' | 'weakness' | 'neutral';
}
/**
 * Complete output of the ConversationAnalyzer.
 */
export interface AnalysisResult {
    readonly observations: readonly ConversationObservation[];
    readonly topicsCovered: readonly string[];
    readonly strengths: readonly string[];
    readonly weaknesses: readonly string[];
    readonly totalMessages: number;
}
export declare class ConversationAnalyzer {
    /**
     * Engagement indicator keywords.
     * Questions, exclamations, and laughter signals suggest higher engagement.
     */
    private static readonly ENGAGEMENT_SIGNALS;
    /**
     * Silence/disengagement indicators.
     */
    private static readonly DISENGAGEMENT_SIGNALS;
    /**
     * Analyze conversation logs and extract observations.
     */
    analyze(conversationLogs: readonly string[]): AnalysisResult;
    /**
     * Count signal keyword occurrences across all log entries.
     */
    private countSignals;
    /**
     * Extract topic keywords from conversation using simple heuristic word frequency.
     * Returns the top-N most frequent non-trivial words.
     */
    private extractTopics;
}

/**
 * Character event payload definitions.
 *
 * Character events carry decisions, emotional transitions, and performance
 * directives produced by the Character Core subsystem.
 * Implements: 06_Runtime/Runtime_Architecture.md §2 (Character Core, Emotion Engine)
 */
import type { EmotionType } from '../../emotions/types.js';
/** Confidence level of the intent (0.0 – 1.0). */
export type ConfidenceScore = number;
export interface CharacterIntentPayload {
    /**
     * A high-level, human-readable description of the intended action.
     * Example: "Congratulate enthusiastically", "Acknowledge donation warmly".
     */
    intent: string;
    /** The raw text of the response Aria will speak. */
    responseText: string;
    /** Confidence in this decision (0.0 – 1.0). */
    confidence: ConfidenceScore;
    /** Optional reference to the event that triggered this intent. */
    triggeredBy?: string;
}
export interface CharacterEmotionChangedPayload {
    /** The emotion transitioning away from (e.g. "neutral"). */
    previousEmotion: EmotionType;
    /** The emotion transitioning to (e.g. "excited"). */
    currentEmotion: EmotionType;
    /**
     * Arousal intensity (0.0 = very subdued, 1.0 = maximum intensity).
     * Implements: 05_AI/Emotion_System.md §Arousal
     */
    intensity: number;
}

/**
 * Core Emotion types and contracts.
 *
 * Implements:
 *   - 05_AI/Emotion_System.md §2 (Personality vs. Emotion)
 *   - 05_AI/Emotion_System.md §3 (Emotional Model)
 *
 * Zero runtime logic — types only.
 */
export type EmotionType = 'neutral' | 'excitement' | 'embarrassment' | 'curiosity' | 'surprise' | 'nervousness' | 'frustration' | 'pride' | 'amusement' | 'suspense';
export type EmotionIntensity = 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
export interface EmotionState {
    readonly valence: number;
    readonly arousal: number;
    readonly baselineValence: number;
    readonly baselineArousal: number;
    readonly momentum: number;
    readonly lastUpdated: number;
    readonly currentEmotion: EmotionType;
    readonly currentIntensity: EmotionIntensity;
}
export interface EmotionRegion {
    readonly emotion: EmotionType;
    readonly intensity: EmotionIntensity;
    readonly minValence: number;
    readonly maxValence: number;
    readonly minArousal: number;
    readonly maxArousal: number;
}
export interface EmotionTriggerProfile {
    readonly eventType: string;
    readonly deltaValence: number;
    readonly deltaArousal: number;
    readonly momentumModifier: number;
    readonly cooldownMs?: number;
}

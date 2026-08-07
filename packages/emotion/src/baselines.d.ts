export type StreamFormat = 'just_chatting' | 'gaming' | 'serious';
export interface BaselineCoordinates {
    valence: number;
    arousal: number;
}
/**
 * Baseline coordinates corresponding to each StreamFormat.
 * Implements: 05_AI/Emotion_System.md §8 (Stream-Type Adaptation).
 */
export declare const BASELINES: Record<StreamFormat, BaselineCoordinates>;

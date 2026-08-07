export type StreamFormat = 'just_chatting' | 'gaming' | 'serious';

export interface BaselineCoordinates {
  valence: number;
  arousal: number;
}

/**
 * Baseline coordinates corresponding to each StreamFormat.
 * Implements: 05_AI/Emotion_System.md §8 (Stream-Type Adaptation).
 */
export const BASELINES: Record<StreamFormat, BaselineCoordinates> = {
  just_chatting: {
    valence: 0.3, // Optimistic/relaxed
    arousal: 0.0,
  },
  gaming: {
    valence: 0.1, // Slightly less relaxed, higher default energy
    arousal: 0.2,
  },
  serious: {
    valence: 0.0, // Empathetic, neutral-to-soft
    arousal: -0.2,
  },
};

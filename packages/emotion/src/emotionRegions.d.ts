import type { EmotionRegion } from '@aria/contracts';
/**
 * Declarative Emotion Regions.
 * Implements: Sprint 3 Architectural Decision #4 (Replace Quadrant Mapping with Emotion Regions)
 *
 * Each region maps a Valence/Arousal coordinate box to a typed EmotionType and EmotionIntensity.
 * Checked sequentially.
 */
export declare const EMOTION_REGIONS: EmotionRegion[];

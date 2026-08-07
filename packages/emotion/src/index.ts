export { EmotionEngine, type EmotionEngineOptions } from './EmotionEngine.js';
export { EMOTION_REGIONS } from './emotionRegions.js';
export { EMOTION_TRIGGERS } from './emotionTriggers.js';
export { BASELINES, type StreamFormat, type BaselineCoordinates } from './baselines.js';

// Re-export contract types for easy consumer use
export type {
  EmotionType,
  EmotionIntensity,
  EmotionState,
  EmotionRegion,
  EmotionTriggerProfile,
} from '@aria/contracts';

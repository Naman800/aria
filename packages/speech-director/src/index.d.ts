/**
 * @aria/speech-director — Root Public API
 *
 * Implements: Sprint 12 — Speech Director Specification
 */
export { SpeechDirector, type SpeechDirectorConfig } from './SpeechDirector.js';
export { ProviderRegistry } from './provider/ProviderRegistry.js';
export { KokoroProvider } from './provider/KokoroProvider.js';
export { VoiceRouter, type VoiceRouterOptions, type VoiceRouterConfig } from './router/VoiceRouter.js';
export { VoiceSession, type VoiceSessionOptions } from './session/VoiceSession.js';
export { SpeechQueue } from './queue/SpeechQueue.js';
export { InMemorySpeechCache, type ISpeechCache, type CacheKeyParams } from './cache/SpeechCache.js';
export { EmotionVoiceMapper } from './emotion/EmotionVoiceMapper.js';
export { SpeechMetricsTracker } from './metrics/SpeechMetricsTracker.js';
export interface SpeechDirectorInternalState {
    isProcessing: boolean;
    queueLength: number;
}
export type { SpeechPriority, EmotionVoiceProfile, PhonemeTimestamp, VisemeTimestamp, WordTimestamp, SentenceTimestamp, SpeechOutput, SpeechProviderHealthResult, SpeechMetrics, QueueMetrics, VoiceSessionState, SpeechRequest, ISpeechProvider, } from '@aria/contracts';

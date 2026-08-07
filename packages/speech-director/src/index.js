/**
 * @aria/speech-director — Root Public API
 *
 * Implements: Sprint 12 — Speech Director Specification
 */
// ── Main API ────────────────────────────────────────────────────────────────
export { SpeechDirector } from './SpeechDirector.js';
// ── Components ──────────────────────────────────────────────────────────────
export { ProviderRegistry } from './provider/ProviderRegistry.js';
export { KokoroProvider } from './provider/KokoroProvider.js';
export { VoiceRouter } from './router/VoiceRouter.js';
export { VoiceSession } from './session/VoiceSession.js';
export { SpeechQueue } from './queue/SpeechQueue.js';
export { InMemorySpeechCache } from './cache/SpeechCache.js';
export { EmotionVoiceMapper } from './emotion/EmotionVoiceMapper.js';
export { SpeechMetricsTracker } from './metrics/SpeechMetricsTracker.js';

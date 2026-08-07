/**
 * @aria/contracts — Speech Director Types
 *
 * Shared type definitions for the Speech Director package.
 * These types define the data structures used across voice routing,
 * provider abstraction, emotional mapping, and queue prioritization.
 *
 * Implements: Sprint 12 — Speech Director Specification
 */

// ─── Speech Priority ────────────────────────────────────────────────────────

/**
 * Priority levels governing the Speech Queue.
 * Higher priority items will interrupt or jump ahead of lower priority items.
 */
export enum SpeechPriority {
  /** Top priority, interrupts all ongoing speech (e.g., critical error, emergency alert) */
  SYSTEM = 0,
  /** High priority, interrupts moderator/conversation (e.g., creator overrides) */
  CREATOR = 1,
  /** Medium priority, interrupts conversation (e.g., moderation alerts) */
  MODERATOR = 2,
  /** Standard priority, normal chat flow, queues sequentially */
  CONVERSATION = 3,
  /** Lowest priority, plays only when nothing else is queued (e.g., ambient remarks) */
  BACKGROUND = 4,
}

// ─── Emotion Voice Profile ──────────────────────────────────────────────────

/**
 * Emotional metadata that modifies voice synthesis parameters.
 * Provides a provider-independent way to express emotion.
 */
export interface EmotionVoiceProfile {
  readonly emotion: 'Happy' | 'Excited' | 'Thinking' | 'Sad' | 'Angry' | 'Teasing' | 'Neutral';
  /** Baseline speech speed multiplier (1.0 is default) */
  readonly speed: number;
  /** Baseline pitch offset (0.0 is default) */
  readonly pitch: number;
  /** Baseline volume multiplier (1.0 is default) */
  readonly volume: number;
  /** Multiplier for pause duration between sentences (1.0 is default) */
  readonly pauseLength: number;
  /** Optional emphasis intensity (provider dependent) */
  readonly emphasis?: number;
  /** Optional breathiness factor (provider dependent) */
  readonly breathiness?: number;
}

// ─── Animation Timelines ────────────────────────────────────────────────────

export interface PhonemeTimestamp {
  readonly phoneme: string;
  readonly startMs: number;
  readonly endMs: number;
}

export interface VisemeTimestamp {
  readonly viseme: string;
  readonly startMs: number;
  readonly endMs: number;
}

export interface WordTimestamp {
  readonly word: string;
  readonly startMs: number;
  readonly endMs: number;
}

export interface SentenceTimestamp {
  readonly sentence: string;
  readonly startMs: number;
  readonly endMs: number;
}

// ─── Speech Output ──────────────────────────────────────────────────────────

/**
 * A provider-independent output payload containing synthesized speech.
 * Wraps raw audio data alongside format information and optional animation metadata.
 */
export interface SpeechOutput {
  /** Raw synthesized audio data */
  readonly rawAudio: ArrayBuffer;
  /** Format of the underlying audio buffer */
  readonly format: 'wav' | 'pcm' | 'mp3' | 'opus';
  /** Sampling rate of the audio (e.g., 44100, 24000) */
  readonly sampleRate: number;
  /** Number of audio channels (e.g., 1 for mono, 2 for stereo) */
  readonly channels: number;
  /** Total duration of the audio in milliseconds */
  readonly durationMs: number;

  // Optional metadata for animation synchronization (Live2D/3D)
  readonly phonemes?: readonly PhonemeTimestamp[];
  readonly visemes?: readonly VisemeTimestamp[];
  readonly words?: readonly WordTimestamp[];
  readonly sentences?: readonly SentenceTimestamp[];

  /** Any provider-specific metadata (e.g., requestId, model version) */
  readonly providerMetadata: Record<string, unknown>;
}

// ─── Provider Health ────────────────────────────────────────────────────────

/**
 * Result of a provider health check.
 */
export interface SpeechProviderHealthResult {
  /** Whether the provider is currently available to accept requests */
  readonly available: boolean;
  /** Measured latency in milliseconds */
  readonly latency: number;
  /** General health score from 0.0 (failing) to 1.0 (perfect) */
  readonly healthScore: number;
  /** Total consecutive synthesis failures */
  readonly failureCount: number;
  /** Epoch timestamp of the last recorded failure */
  readonly lastFailureTime?: number;
}

// ─── Speech Metrics ─────────────────────────────────────────────────────────

/**
 * Diagnostic metrics tracked by the Speech Director.
 */
export interface SpeechMetrics {
  readonly providerId: string;
  readonly averageSynthesisLatencyMs: number;
  readonly queueLength: number;
  readonly cacheHits: number;
  readonly cacheMisses: number;
  readonly providerFailures: number;
  readonly totalGeneratedDurationMs: number;
}

export interface QueueMetrics {
  readonly currentLength: number;
  readonly maxReached: number;
}

// ─── Voice Session State ────────────────────────────────────────────────────

/**
 * Metadata state for an active voice session.
 * Locks a specific provider and voice for the duration of a stream.
 */
export interface VoiceSessionState {
  readonly sessionId: string;
  readonly streamId: string;
  /** Whether the provider is firmly locked for this session */
  readonly providerLocked: boolean;
  readonly createdAt: number;
  readonly language: string;
  readonly providerId: string;
  readonly voiceId: string;
  readonly currentEmotionProfile: EmotionVoiceProfile;
}

// ─── Speech Queue Request ───────────────────────────────────────────────────

/**
 * A pending request inside the speech queue.
 */
export interface SpeechRequest {
  readonly id: string;
  readonly text: string;
  readonly priority: SpeechPriority;
  readonly emotionProfile: EmotionVoiceProfile;
}

// ─── Provider Abstraction ───────────────────────────────────────────────────

/**
 * Core interface for any Speech / TTS Provider (e.g., ElevenLabs, Kokoro, Piper).
 */
export interface ISpeechProvider {
  readonly id: string;
  readonly name: string;
  readonly type: 'cloud' | 'local';
  readonly supportedLanguages: readonly string[];

  /** Verify the health and latency of the provider */
  checkHealth(): Promise<SpeechProviderHealthResult>;

  /** Synthesize text into audio using the specified emotion profile */
  synthesize(text: string, profile: EmotionVoiceProfile, voiceId: string): Promise<SpeechOutput>;
}

/**
 * VoiceSession.ts — Active Voice Session
 *
 * Represents an active streaming session locked to a specific provider.
 * Wraps the provider to enforce session constraints, apply caching,
 * and record metrics.
 */
import type { VoiceSessionState, EmotionVoiceProfile, SpeechOutput, ISpeechProvider, SpeechMetrics, QueueMetrics } from '@aria/contracts';
import type { ISpeechCache } from '../cache/SpeechCache.js';
export interface VoiceSessionOptions {
    readonly sessionId: string;
    readonly streamId: string;
    readonly provider: ISpeechProvider;
    readonly voiceId: string;
    readonly language: string;
    readonly cache: ISpeechCache;
    readonly initialEmotionProfile: EmotionVoiceProfile;
    readonly outputFormat: 'wav' | 'pcm' | 'mp3' | 'opus';
}
export declare class VoiceSession {
    private readonly provider;
    private readonly cache;
    private readonly metricsTracker;
    private readonly outputFormat;
    private currentState;
    private isClosed;
    constructor(options: VoiceSessionOptions);
    /**
     * Retrieves the current session state.
     */
    getState(): VoiceSessionState;
    /**
     * Update the active emotion profile.
     */
    updateEmotion(emotionProfile: EmotionVoiceProfile): void;
    /**
     * Synthesize text into speech, utilizing the cache if available.
     */
    speak(text: string): Promise<SpeechOutput>;
    /**
     * Get metrics for the session.
     */
    getMetrics(queueMetrics: QueueMetrics): SpeechMetrics;
    /**
     * Close the session, unlocking the provider (conceptually).
     */
    close(): void;
}

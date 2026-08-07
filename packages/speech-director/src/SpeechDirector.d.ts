/**
 * SpeechDirector.ts — Top-level API
 *
 * Orchestrates the full speech pipeline:
 * Request -> Queue -> Session -> Cache -> Provider -> SpeechOutput
 */
import type { SpeechOutput, SpeechRequest, SpeechPriority, SpeechMetrics } from '@aria/contracts';
import { ProviderRegistry } from './provider/ProviderRegistry.js';
import { type VoiceRouterOptions } from './router/VoiceRouter.js';
import { VoiceSession } from './session/VoiceSession.js';
import { type ISpeechCache } from './cache/SpeechCache.js';
export interface SpeechDirectorConfig {
    readonly defaultOutputFormat?: 'wav' | 'pcm' | 'mp3' | 'opus';
    readonly cache?: ISpeechCache;
    readonly kokoroUrl?: string;
}
export declare class SpeechDirector {
    readonly registry: ProviderRegistry;
    private readonly router;
    private readonly queue;
    private readonly cache;
    private activeSession;
    private requestCounter;
    private isProcessing;
    /**
     * Callback fired whenever a speech request is successfully synthesized.
     */
    onSpeechOutputReady?: (output: SpeechOutput, request: SpeechRequest) => void;
    constructor(config?: SpeechDirectorConfig);
    /**
     * Start a new streaming voice session, locking in the best provider.
     */
    startSession(streamId: string, language: string, voiceId: string, options?: VoiceRouterOptions): Promise<VoiceSession>;
    /**
     * End the current streaming session.
     */
    endSession(): void;
    /**
     * Enqueue a request for speech synthesis.
     * Uses the queue for priority management and ordered playback.
     */
    speak(text: string, priority: SpeechPriority, emotion?: string): string;
    /**
     * Interrupt the queue with a specific priority.
     * Clears lower-priority requests.
     */
    interrupt(priority: SpeechPriority): void;
    /**
     * Internal processing loop to synthesize requests sequentially.
     */
    private processQueue;
    /**
     * Get current diagnostic metrics.
     */
    getMetrics(): SpeechMetrics | null;
}

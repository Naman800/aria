/**
 * SpeechCache.ts — Speech Output Caching
 *
 * Caches synthesized SpeechOutput to avoid redundant synthesis calls
 * for frequently repeated phrases (e.g., "Welcome back!").
 *
 * Keys must include provider, voice, language, emotion, format, and text
 * to prevent collisions.
 */
import type { EmotionVoiceProfile, SpeechOutput } from '@aria/contracts';
export interface CacheKeyParams {
    readonly providerId: string;
    readonly voiceId: string;
    readonly language: string;
    readonly emotionProfile: EmotionVoiceProfile;
    readonly audioFormat: string;
    readonly text: string;
}
export interface ISpeechCache {
    get(params: CacheKeyParams): Promise<SpeechOutput | null>;
    set(params: CacheKeyParams, output: SpeechOutput): Promise<void>;
    clear(): Promise<void>;
}
export declare class InMemorySpeechCache implements ISpeechCache {
    private readonly cache;
    private readonly MAX_CACHE_ENTRIES;
    get(params: CacheKeyParams): Promise<SpeechOutput | null>;
    set(params: CacheKeyParams, output: SpeechOutput): Promise<void>;
    clear(): Promise<void>;
    /**
     * Generates a deterministic, collision-resistant string key.
     */
    private generateKey;
}

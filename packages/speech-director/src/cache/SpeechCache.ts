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
import { createHash } from 'crypto';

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

export class InMemorySpeechCache implements ISpeechCache {
  private readonly cache = new Map<string, SpeechOutput>();
  
  // Hard limit to prevent memory leaks in long streams
  private readonly MAX_CACHE_ENTRIES = 1000;

  public async get(params: CacheKeyParams): Promise<SpeechOutput | null> {
    const key = this.generateKey(params);
    return this.cache.get(key) || null;
  }

  public async set(params: CacheKeyParams, output: SpeechOutput): Promise<void> {
    if (this.cache.size >= this.MAX_CACHE_ENTRIES) {
      // Very simple eviction: clear the oldest (relies on Map insertion order)
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }
    const key = this.generateKey(params);
    this.cache.set(key, output);
  }

  public async clear(): Promise<void> {
    this.cache.clear();
  }

  /**
   * Generates a deterministic, collision-resistant string key.
   */
  private generateKey(params: CacheKeyParams): string {
    const normalizedText = params.text.trim().toLowerCase();
    
    // Hash the emotion profile to keep the key compact but unique
    const emotionString = JSON.stringify({
      e: params.emotionProfile.emotion,
      s: params.emotionProfile.speed,
      p: params.emotionProfile.pitch,
      v: params.emotionProfile.volume,
      pl: params.emotionProfile.pauseLength,
      em: params.emotionProfile.emphasis,
      b: params.emotionProfile.breathiness,
    });
    
    const emotionHash = createHash('sha256').update(emotionString).digest('hex').substring(0, 8);

    return `${params.providerId}:${params.voiceId}:${params.language}:${params.audioFormat}:${emotionHash}:${normalizedText}`;
  }
}

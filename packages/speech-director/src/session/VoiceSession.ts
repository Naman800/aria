/**
 * VoiceSession.ts — Active Voice Session
 *
 * Represents an active streaming session locked to a specific provider.
 * Wraps the provider to enforce session constraints, apply caching,
 * and record metrics.
 */
import type { 
  VoiceSessionState, 
  EmotionVoiceProfile, 
  SpeechOutput, 
  ISpeechProvider,
  SpeechMetrics,
  QueueMetrics
} from '@aria/contracts';
import type { ISpeechCache, CacheKeyParams } from '../cache/SpeechCache.js';
import { SpeechMetricsTracker } from '../metrics/SpeechMetricsTracker.js';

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

export class VoiceSession {
  private readonly provider: ISpeechProvider;
  private readonly cache: ISpeechCache;
  private readonly metricsTracker: SpeechMetricsTracker;
  private readonly outputFormat: string;
  
  private currentState: VoiceSessionState;
  private isClosed = false;

  constructor(options: VoiceSessionOptions) {
    this.provider = options.provider;
    this.cache = options.cache;
    this.outputFormat = options.outputFormat;
    this.metricsTracker = new SpeechMetricsTracker(options.provider.id);
    
    this.currentState = Object.freeze({
      sessionId: options.sessionId,
      streamId: options.streamId,
      providerLocked: true,
      createdAt: Date.now(),
      language: options.language,
      providerId: options.provider.id,
      voiceId: options.voiceId,
      currentEmotionProfile: options.initialEmotionProfile,
    });
  }

  /**
   * Retrieves the current session state.
   */
  public getState(): VoiceSessionState {
    return this.currentState;
  }

  /**
   * Update the active emotion profile.
   */
  public updateEmotion(emotionProfile: EmotionVoiceProfile): void {
    if (this.isClosed) throw new Error('Session is closed');
    this.currentState = Object.freeze({
      ...this.currentState,
      currentEmotionProfile: emotionProfile,
    });
  }

  /**
   * Synthesize text into speech, utilizing the cache if available.
   */
  public async speak(text: string): Promise<SpeechOutput> {
    if (this.isClosed) throw new Error('Session is closed');
    
    const profile = this.currentState.currentEmotionProfile;
    const cacheParams: CacheKeyParams = {
      providerId: this.currentState.providerId,
      voiceId: this.currentState.voiceId,
      language: this.currentState.language,
      emotionProfile: profile,
      audioFormat: this.outputFormat,
      text,
    };

    // Check Cache
    const cached = await this.cache.get(cacheParams);
    if (cached) {
      this.metricsTracker.recordCacheHit();
      return cached;
    }
    
    this.metricsTracker.recordCacheMiss();

    // Call Provider
    const startTime = Date.now();
    try {
      const output = await this.provider.synthesize(text, profile, this.currentState.voiceId);
      const latency = Date.now() - startTime;
      
      this.metricsTracker.recordSynthesis(latency, output.durationMs);
      await this.cache.set(cacheParams, output);
      
      return output;
    } catch (error) {
      this.metricsTracker.recordFailure();
      throw error;
    }
  }

  /**
   * Get metrics for the session.
   */
  public getMetrics(queueMetrics: QueueMetrics): SpeechMetrics {
    return this.metricsTracker.getMetrics(queueMetrics);
  }

  /**
   * Close the session, unlocking the provider (conceptually).
   */
  public close(): void {
    this.isClosed = true;
  }
}

/**
 * SpeechDirector.ts — Top-level API
 *
 * Orchestrates the full speech pipeline:
 * Request -> Queue -> Session -> Cache -> Provider -> SpeechOutput
 */
import type { 
  SpeechOutput, 
  SpeechRequest, 
  SpeechPriority, 
  ISpeechProvider,
  SpeechMetrics,
  EmotionVoiceProfile
} from '@aria/contracts';
import { ProviderRegistry } from './provider/ProviderRegistry.js';
import { VoiceRouter, type VoiceRouterOptions } from './router/VoiceRouter.js';
import { VoiceSession } from './session/VoiceSession.js';
import { SpeechQueue } from './queue/SpeechQueue.js';
import { InMemorySpeechCache, type ISpeechCache } from './cache/SpeechCache.js';
import { EmotionVoiceMapper } from './emotion/EmotionVoiceMapper.js';

export interface SpeechDirectorConfig {
  readonly defaultOutputFormat?: 'wav' | 'pcm' | 'mp3' | 'opus';
  readonly cache?: ISpeechCache;
  readonly kokoroUrl?: string;
}

export class SpeechDirector {
  public readonly registry = new ProviderRegistry();
  private readonly router: VoiceRouter;
  private readonly queue = new SpeechQueue();
  private readonly cache: ISpeechCache;
  
  private activeSession: VoiceSession | null = null;
  private requestCounter = 0;
  private isProcessing = false;

  /**
   * Callback fired whenever a speech request is successfully synthesized.
   */
  public onSpeechOutputReady?: (output: SpeechOutput, request: SpeechRequest) => void;

  constructor(config: SpeechDirectorConfig = {}) {
    this.cache = config.cache ?? new InMemorySpeechCache();
    this.router = new VoiceRouter(this.registry, {
      cache: this.cache,
      defaultOutputFormat: config.defaultOutputFormat,
    });
  }

  /**
   * Start a new streaming voice session, locking in the best provider.
   */
  public async startSession(
    streamId: string, 
    language: string, 
    voiceId: string, 
    options?: VoiceRouterOptions
  ): Promise<VoiceSession> {
    if (this.activeSession) {
      this.activeSession.close();
    }
    
    this.activeSession = await this.router.createSession(streamId, language, voiceId, options);
    return this.activeSession;
  }

  /**
   * End the current streaming session.
   */
  public endSession(): void {
    if (this.activeSession) {
      this.activeSession.close();
      this.activeSession = null;
    }
  }

  /**
   * Enqueue a request for speech synthesis.
   * Uses the queue for priority management and ordered playback.
   */
  public speak(
    text: string, 
    priority: SpeechPriority, 
    emotion: string = 'Neutral'
  ): string {
    if (!this.activeSession) {
      throw new Error('No active voice session. Call startSession first.');
    }

    const emotionProfile = EmotionVoiceMapper.getProfile(emotion);
    const request: SpeechRequest = {
      id: `req-${++this.requestCounter}`,
      text,
      priority,
      emotionProfile,
    };

    this.queue.enqueue(request);
    
    // Fire and forget processing loop
    this.processQueue().catch(console.error);

    return request.id;
  }

  /**
   * Interrupt the queue with a specific priority.
   * Clears lower-priority requests.
   */
  public interrupt(priority: SpeechPriority): void {
    this.queue.interrupt(priority);
    if (this.activeSession) {
      const provider = (this.activeSession as any).provider;
      if (provider && typeof provider.stop === 'function') {
        provider.stop().catch(console.error);
      }
    }
  }

  /**
   * Internal processing loop to synthesize requests sequentially.
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessing || !this.activeSession) return;
    this.isProcessing = true;

    try {
      while (true) {
        const nextRequest = this.queue.getNext();
        if (!nextRequest) break;

        // Ensure session is still active
        if (!this.activeSession) break;

        // Ensure emotion matches request
        this.activeSession.updateEmotion(nextRequest.emotionProfile);
        
        // Synthesize
        const output = await this.activeSession.speak(nextRequest.text);
        
        // Dispatch callback
        if (this.onSpeechOutputReady) {
          this.onSpeechOutputReady(output, nextRequest);
        }
      }
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Get current diagnostic metrics.
   */
  public getMetrics(): SpeechMetrics | null {
    if (!this.activeSession) return null;
    return this.activeSession.getMetrics(this.queue.getMetrics());
  }
}

/**
 * VoiceRouter.ts — Provider Selection
 *
 * Selects the best provider BEFORE a stream starts based on health,
 * latency, and availability. Creates a locked VoiceSession.
 */
import type { ISpeechProvider } from '@aria/contracts';
import { ProviderRegistry } from '../provider/ProviderRegistry.js';
import { VoiceSession, type VoiceSessionOptions } from '../session/VoiceSession.js';
import { EmotionVoiceMapper } from '../emotion/EmotionVoiceMapper.js';
import type { ISpeechCache } from '../cache/SpeechCache.js';

export interface VoiceRouterOptions {
  readonly preferredProviderId?: string;
  readonly forceOffline?: boolean;
}

export interface VoiceRouterConfig {
  readonly cache: ISpeechCache;
  readonly defaultOutputFormat?: 'wav' | 'pcm' | 'mp3' | 'opus';
}

export class VoiceRouter {
  private readonly registry: ProviderRegistry;
  private readonly cache: ISpeechCache;
  private readonly defaultOutputFormat: 'wav' | 'pcm' | 'mp3' | 'opus';
  private sessionCounter = 0;

  constructor(registry: ProviderRegistry, config: VoiceRouterConfig) {
    this.registry = registry;
    this.cache = config.cache;
    this.defaultOutputFormat = config.defaultOutputFormat ?? 'wav';
  }

  /**
   * Create a locked voice session for a new stream.
   * Scans providers and selects the best one based on health and availability.
   */
  public async createSession(
    streamId: string,
    language: string,
    voiceId: string,
    options?: VoiceRouterOptions
  ): Promise<VoiceSession> {
    const providers = this.registry.getAll();
    if (providers.length === 0) {
      throw new Error('No speech providers registered.');
    }

    let selectedProvider: ISpeechProvider | null = null;
    let bestScore = -1;

    for (const provider of providers) {
      if (options?.forceOffline && provider.type === 'cloud') {
        continue; // Skip cloud providers if offline forced
      }

      if (!provider.supportedLanguages.includes(language)) {
        continue; // Skip if language not supported
      }

      // Check health
      try {
        const health = await provider.checkHealth();
        if (!health.available) continue;

        let score = health.healthScore * 1000 - health.latency;

        // Boost score if it's the preferred provider
        if (options?.preferredProviderId === provider.id) {
          score += 10000;
        }

        if (score > bestScore) {
          bestScore = score;
          selectedProvider = provider;
        }
      } catch (e) {
        // Skip provider if health check throws
        continue;
      }
    }

    if (!selectedProvider) {
      throw new Error('No healthy speech providers available for the requested configuration.');
    }

    const sessionId = `vs-${++this.sessionCounter}-${Date.now()}`;
    const initialEmotionProfile = EmotionVoiceMapper.getProfile('Neutral');

    return new VoiceSession({
      sessionId,
      streamId,
      provider: selectedProvider,
      voiceId,
      language,
      cache: this.cache,
      initialEmotionProfile,
      outputFormat: this.defaultOutputFormat,
    });
  }
}

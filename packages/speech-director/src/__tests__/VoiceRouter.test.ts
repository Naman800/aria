/**
 * VoiceRouter.test.ts
 */
import { describe, it, expect, vi } from 'vitest';
import { VoiceRouter } from '../router/VoiceRouter.js';
import { ProviderRegistry } from '../provider/ProviderRegistry.js';
import { InMemorySpeechCache } from '../cache/SpeechCache.js';
import type { ISpeechProvider, SpeechProviderHealthResult, SpeechOutput, EmotionVoiceProfile } from '@aria/contracts';

function createMockProvider(
  id: string, 
  available: boolean, 
  latency: number, 
  score: number,
  type: 'cloud' | 'local' = 'cloud'
): ISpeechProvider {
  return {
    id,
    name: `Mock ${id}`,
    type,
    supportedLanguages: ['en', 'ja'],
    checkHealth: async (): Promise<SpeechProviderHealthResult> => ({
      available, latency, healthScore: score, failureCount: 0
    }),
    synthesize: async (t, p, v): Promise<SpeechOutput> => ({} as SpeechOutput),
  };
}

describe('VoiceRouter', () => {
  it('should select the best healthy provider', async () => {
    const registry = new ProviderRegistry();
    registry.register(createMockProvider('bad', true, 500, 0.5));
    registry.register(createMockProvider('good', true, 100, 0.9));
    registry.register(createMockProvider('offline', false, 10, 1.0));

    const router = new VoiceRouter(registry, { cache: new InMemorySpeechCache() });
    
    const session = await router.createSession('stream-1', 'en', 'voice-1');
    expect(session.getState().providerId).toBe('good');
  });

  it('should respect preferred provider if healthy', async () => {
    const registry = new ProviderRegistry();
    registry.register(createMockProvider('p1', true, 100, 0.9));
    registry.register(createMockProvider('pref', true, 150, 0.8));

    const router = new VoiceRouter(registry, { cache: new InMemorySpeechCache() });
    
    const session = await router.createSession('stream-1', 'en', 'voice-1', {
      preferredProviderId: 'pref'
    });
    
    expect(session.getState().providerId).toBe('pref');
  });

  it('should skip cloud providers if forceOffline is true', async () => {
    const registry = new ProviderRegistry();
    registry.register(createMockProvider('cloud1', true, 100, 0.9, 'cloud'));
    registry.register(createMockProvider('local1', true, 200, 0.8, 'local'));

    const router = new VoiceRouter(registry, { cache: new InMemorySpeechCache() });
    
    const session = await router.createSession('stream-1', 'en', 'voice-1', {
      forceOffline: true
    });
    
    expect(session.getState().providerId).toBe('local1');
  });

  it('should throw if no providers are healthy', async () => {
    const registry = new ProviderRegistry();
    registry.register(createMockProvider('offline1', false, 100, 0.9));

    const router = new VoiceRouter(registry, { cache: new InMemorySpeechCache() });
    
    await expect(router.createSession('stream-1', 'en', 'voice-1'))
      .rejects.toThrow(/No healthy speech providers/);
  });
});

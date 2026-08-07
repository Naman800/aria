/**
 * SpeechCache.test.ts
 */
import { describe, it, expect } from 'vitest';
import { InMemorySpeechCache, type CacheKeyParams } from '../cache/SpeechCache.js';
import type { EmotionVoiceProfile, SpeechOutput } from '@aria/contracts';

const mockProfile: EmotionVoiceProfile = {
  emotion: 'Neutral', speed: 1, pitch: 1, volume: 1, pauseLength: 1
};

const mockOutput: SpeechOutput = {
  rawAudio: new ArrayBuffer(8),
  format: 'wav',
  sampleRate: 24000,
  channels: 1,
  durationMs: 1000,
  providerMetadata: {}
};

describe('InMemorySpeechCache', () => {
  it('should cache and retrieve items', async () => {
    const cache = new InMemorySpeechCache();
    const params: CacheKeyParams = {
      providerId: 'p1',
      voiceId: 'v1',
      language: 'en',
      emotionProfile: mockProfile,
      audioFormat: 'wav',
      text: 'Hello world',
    };

    expect(await cache.get(params)).toBeNull();
    
    await cache.set(params, mockOutput);
    const cached = await cache.get(params);
    
    expect(cached).toBeDefined();
    expect(cached?.format).toBe('wav');
  });

  it('should isolate different texts', async () => {
    const cache = new InMemorySpeechCache();
    const params: CacheKeyParams = {
      providerId: 'p1', voiceId: 'v1', language: 'en', emotionProfile: mockProfile, audioFormat: 'wav',
      text: 'Hello world',
    };
    
    await cache.set(params, mockOutput);
    
    const diffParams = { ...params, text: 'Hello Aria' };
    expect(await cache.get(diffParams)).toBeNull();
  });

  it('should isolate different emotions', async () => {
    const cache = new InMemorySpeechCache();
    const params: CacheKeyParams = {
      providerId: 'p1', voiceId: 'v1', language: 'en', emotionProfile: mockProfile, audioFormat: 'wav',
      text: 'Hello world',
    };
    
    await cache.set(params, mockOutput);
    
    const diffParams = { ...params, emotionProfile: { ...mockProfile, emotion: 'Happy' as const } };
    expect(await cache.get(diffParams)).toBeNull();
  });

  it('should clear cache', async () => {
    const cache = new InMemorySpeechCache();
    const params: CacheKeyParams = {
      providerId: 'p1', voiceId: 'v1', language: 'en', emotionProfile: mockProfile, audioFormat: 'wav',
      text: 'Hello world',
    };
    
    await cache.set(params, mockOutput);
    await cache.clear();
    
    expect(await cache.get(params)).toBeNull();
  });
});

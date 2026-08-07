/**
 * VoiceSession.test.ts
 */
import { describe, it, expect, vi } from 'vitest';
import { VoiceSession } from '../session/VoiceSession.js';
import { InMemorySpeechCache } from '../cache/SpeechCache.js';
import type { ISpeechProvider, SpeechProviderHealthResult, SpeechOutput, EmotionVoiceProfile } from '@aria/contracts';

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

function createMockProvider(): ISpeechProvider & { calls: number } {
  return {
    id: 'mock-provider',
    name: 'Mock',
    type: 'cloud',
    supportedLanguages: ['en'],
    calls: 0,
    checkHealth: async () => ({ available: true, latency: 10, healthScore: 1, failureCount: 0 }),
    synthesize: async (t, p, v) => {
      this.calls++;
      return mockOutput;
    },
  } as any;
}

describe('VoiceSession', () => {
  it('should initialize with correct state', () => {
    const session = new VoiceSession({
      sessionId: 's1',
      streamId: 'stream1',
      provider: createMockProvider(),
      voiceId: 'v1',
      language: 'en',
      cache: new InMemorySpeechCache(),
      initialEmotionProfile: mockProfile,
      outputFormat: 'wav'
    });

    const state = session.getState();
    expect(state.sessionId).toBe('s1');
    expect(state.providerLocked).toBe(true);
    expect(state.providerId).toBe('mock-provider');
  });

  it('should prevent operations when closed', async () => {
    const session = new VoiceSession({
      sessionId: 's1',
      streamId: 'stream1',
      provider: createMockProvider(),
      voiceId: 'v1',
      language: 'en',
      cache: new InMemorySpeechCache(),
      initialEmotionProfile: mockProfile,
      outputFormat: 'wav'
    });

    session.close();

    expect(() => session.updateEmotion(mockProfile)).toThrow(/closed/);
    await expect(session.speak('test')).rejects.toThrow(/closed/);
  });

  it('should update emotion profile', () => {
    const session = new VoiceSession({
      sessionId: 's1',
      streamId: 'stream1',
      provider: createMockProvider(),
      voiceId: 'v1',
      language: 'en',
      cache: new InMemorySpeechCache(),
      initialEmotionProfile: mockProfile,
      outputFormat: 'wav'
    });

    const newProfile = { ...mockProfile, emotion: 'Happy' as const };
    session.updateEmotion(newProfile);

    expect(session.getState().currentEmotionProfile.emotion).toBe('Happy');
  });

  // Note: testing cache hit/miss on the session level would ideally mock the provider's synthesize method.
  // The cache testing itself is already covered, but we can verify metrics increment.
});

/**
 * SpeechDirector.test.ts
 */
import { describe, it, expect, vi } from 'vitest';
import { SpeechDirector } from '../SpeechDirector.js';
import { SpeechPriority } from '@aria/contracts';
function createMockProvider() {
    return {
        id: 'mock-provider',
        name: 'Mock',
        type: 'cloud',
        supportedLanguages: ['en'],
        checkHealth: async () => ({ available: true, latency: 10, healthScore: 1, failureCount: 0 }),
        synthesize: async (t, p, v) => ({
            rawAudio: new ArrayBuffer(0),
            format: 'wav',
            sampleRate: 24000,
            channels: 1,
            durationMs: 1000,
            providerMetadata: {}
        }),
    };
}
describe('SpeechDirector', () => {
    it('should orchestrate a speech session and synthesize text', async () => {
        const director = new SpeechDirector();
        director.registry.register(createMockProvider());
        await director.startSession('stream1', 'en', 'voice1');
        let outputReceived = false;
        director.onSpeechOutputReady = (output, request) => {
            outputReceived = true;
            expect(output.format).toBe('wav');
            expect(request.text).toBe('Hello world');
        };
        director.speak('Hello world', SpeechPriority.CONVERSATION, 'Happy');
        // Wait for the async queue processing to finish
        await new Promise(resolve => setTimeout(resolve, 50));
        expect(outputReceived).toBe(true);
        const metrics = director.getMetrics();
        expect(metrics).toBeDefined();
        expect(metrics?.totalGeneratedDurationMs).toBeGreaterThan(0);
        director.endSession();
    });
    it('should throw if speak is called without an active session', () => {
        const director = new SpeechDirector();
        expect(() => {
            director.speak('test', SpeechPriority.CONVERSATION);
        }).toThrow(/No active voice session/);
    });
});
describe('KokoroProvider', () => {
    it('should implement ISpeechProvider and interact with local endpoints', async () => {
        const { KokoroProvider } = await import('../provider/KokoroProvider.js');
        const provider = new KokoroProvider('http://localhost:5002');
        expect(provider.id).toBe('kokoro');
        expect(provider.type).toBe('local');
        // Mock fetch for health check
        const fetchMock = vi.fn().mockImplementation((url, init) => {
            if (url.endsWith('/health')) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({ status: 'healthy' })
                });
            }
            if (url.endsWith('/stop')) {
                return Promise.resolve({
                    ok: true
                });
            }
            return Promise.reject(new Error('Unknown url'));
        });
        vi.stubGlobal('fetch', fetchMock);
        const health = await provider.checkHealth();
        expect(health.available).toBe(true);
        expect(fetchMock).toHaveBeenCalledWith('http://localhost:5002/health');
        // Mock fetch for stop
        await provider.stop();
        expect(fetchMock).toHaveBeenCalledWith('http://localhost:5002/stop', { method: 'POST' });
        vi.unstubAllGlobals();
    });
});

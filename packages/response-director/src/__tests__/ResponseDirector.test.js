import { describe, it, expect } from 'vitest';
import { ResponseDirector } from '../ResponseDirector.js';
import { RESPONSE_FALLBACKS } from '../config/ResponseFallbackConfig.js';
// ---------------------------------------------------------------------------
// Mock Fixtures
// ---------------------------------------------------------------------------
const MOCK_CONTEXT = {
    characterIdentity: { fullName: 'Aria', stageName: 'Aria', age: '20', culture: 'Global', languages: [], values: [], longTermDreams: [] },
    emergentIdentity: { favoriteGames: [], favoriteGenres: [], favoriteCreators: [], catchphrases: [], emojis: [], streamRituals: [] },
    characterState: {
        isSuspended: false,
        performanceState: 'idle',
        focusTarget: 'chat',
        fatigue: 0,
        currentActivity: 'idle',
        streamContext: { format: 'just_chatting', durationMs: 0, activeGoals: [] },
        emotion: { valence: 0, arousal: 0, currentEmotion: 'neutral', currentIntensity: 'LOW' },
    },
    performanceDecision: {
        intent: { intentType: 'Conversation', intensity: 'LOW', reason: 'chat', confidence: 0.8, sourceEvaluator: 'Fallback', generatedAt: 0, duration: 1000, interruptible: true },
        winningEvaluator: 'Fallback',
        evaluatedEvaluators: [],
        evaluationDuration: 0,
        confidence: 0.8,
    },
    conversationDecision: {
        plan: { goal: 'chat', strategy: 'chat', tone: 'friendly_warm', pacing: 'moderate', languageStyle: 'hinglish', dialogueStructure: 'chat', topicProgression: [], expectedOutcome: { desiredViewerFeeling: 'happy', desiredCommunityEffect: 'chat', measurableSuccessCriteria: 'chat' }, interruptPolicy: 'SoftInterrupt' },
        selectedStrategy: 'chat',
        planningReason: 'chat',
        alternativeStrategies: [],
        planningDuration: 0,
        confidence: 0.8,
    },
    creatorOverrides: { safetyLevel: 'standard', forbiddenWords: ['forbiddenword'], dynamicDirectives: [] },
    runtimeMetadata: { version: '1', systemStatus: 'ok', elapsedMs: 0, tickCount: 0 },
    speechStyle: { primaryLanguage: 'english', allowedDialects: [] },
    generatedAt: 0,
};
const MOCK_RESPONSE = {
    text: '  "Hello yaar, kaise ho?"  ',
    usage: { promptTokens: 50, completionTokens: 10, totalTokens: 60 },
    metadata: { providerName: 'mock', modelName: 'test-model', latencyMs: 5.0, finishReason: 'stop' },
    warnings: [],
};
// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('ResponseDirector — Processing & Normalization', () => {
    it('cleans up surrounding markdown speech quotes and multiple whitespaces', () => {
        const director = new ResponseDirector();
        const result = director.processResponse(MOCK_RESPONSE, MOCK_CONTEXT);
        expect(result.originalText).toBe(MOCK_RESPONSE.text);
        expect(result.validatedText).toBe('Hello yaar, kaise ho?'); // stripped quotes and trimmed
        expect(result.summary.status).toBe('approved');
        expect(result.isFallbackApplied).toBe(false);
    });
    it('calculates Hinglish presence metrics ratio cleanly', () => {
        const director = new ResponseDirector();
        const result = director.processResponse(MOCK_RESPONSE, MOCK_CONTEXT);
        expect(result.summary.metrics.hinglishRatio).toBeGreaterThan(0.0);
        expect(result.summary.metrics.hinglishRatio).toBeLessThanOrEqual(1.0);
        // 'kaise' is one of the Hinglish keywords in keywords list, so hinglishRatio should be computed
        expect(result.summary.metrics.wordCount).toBe(4); // Hello yaar, kaise ho?
    });
});
describe('ResponseDirector — Fallback Redirections', () => {
    it('substitutes response with forbidden words fallback if matches', () => {
        const director = new ResponseDirector();
        const badResponse = {
            ...MOCK_RESPONSE,
            text: 'Do not use forbiddenword in response.',
        };
        const result = director.processResponse(badResponse, MOCK_CONTEXT);
        expect(result.summary.status).toBe('rejected');
        expect(result.isFallbackApplied).toBe(true);
        expect(result.validatedText).toBe(RESPONSE_FALLBACKS.forbidden);
    });
    it('substitutes response with safety controversial fallback if matches', () => {
        const director = new ResponseDirector();
        const badResponse = {
            ...MOCK_RESPONSE,
            text: 'This is blasphemy content.',
        };
        const result = director.processResponse(badResponse, MOCK_CONTEXT);
        expect(result.summary.status).toBe('rejected');
        expect(result.isFallbackApplied).toBe(true);
        expect(result.validatedText).toBe(RESPONSE_FALLBACKS.safety);
    });
});
describe('ResponseDirector — Determinism & Immutability', () => {
    it('is completely deterministic', () => {
        const director = new ResponseDirector();
        const t0 = 777111;
        const r1 = director.processResponse(MOCK_RESPONSE, MOCK_CONTEXT, t0);
        const r2 = director.processResponse(MOCK_RESPONSE, MOCK_CONTEXT, t0);
        expect(r1.validatedText).toBe(r2.validatedText);
        expect(r1.summary).toEqual(r2.summary);
    });
    it('exposes frozen immutable ValidatedResponse snapshots', () => {
        const director = new ResponseDirector();
        const result = director.processResponse(MOCK_RESPONSE, MOCK_CONTEXT);
        expect(Object.isFrozen(result)).toBe(true);
        expect(Object.isFrozen(result.summary)).toBe(true);
        expect(Object.isFrozen(result.summary.issues)).toBe(true);
        expect(Object.isFrozen(result.summary.metrics)).toBe(true);
        expect(() => {
            result.validatedText = 'hack';
        }).toThrow(TypeError);
    });
});
describe('ResponseDirector — Performance Benchmark', () => {
    it('resolves 1000 validations in under 10ms', () => {
        const director = new ResponseDirector();
        const start = performance.now();
        for (let i = 0; i < 1000; i++) {
            director.processResponse(MOCK_RESPONSE, MOCK_CONTEXT, i * 10);
        }
        const end = performance.now();
        const totalTime = end - start;
        expect(totalTime).toBeLessThan(10.0); // Satisfies <10ms for 1000 executions limit
    });
});

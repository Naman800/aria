import { describe, it, expect } from 'vitest';
import { LLMGateway } from '../LLMGateway.js';
import { PromptCompiler } from '../PromptCompiler.js';
// ---------------------------------------------------------------------------
// Mock Fixtures
// ---------------------------------------------------------------------------
const MOCK_CONTEXT = {
    characterIdentity: {
        fullName: 'Aria Perform',
        stageName: 'Aria',
        age: 'Early 20s',
        culture: 'Indian-Global',
        languages: ['English', 'Hindi'],
        values: ['Respect Viewers'],
        longTermDreams: ['Build community'],
    },
    emergentIdentity: {
        favoriteGames: ['Silent Hill'],
        favoriteGenres: ['Horror'],
        favoriteCreators: ['CreatorX'],
        catchphrases: ['Kya baat kar rahe ho?'],
        emojis: ['✨'],
        streamRituals: ['Intro sway'],
    },
    characterState: {
        isSuspended: false,
        performanceState: 'idle',
        focusTarget: 'internal',
        fatigue: 0.0,
        currentActivity: 'Idle',
        streamContext: {
            format: 'just_chatting',
            durationMs: 5000,
            currentTopic: 'general_chat',
            activeGoals: ['Beat boss'],
        },
        emotion: {
            valence: 0.3,
            arousal: 0.0,
            currentEmotion: 'neutral',
            currentIntensity: 'LOW',
        },
    },
    performanceDecision: {
        intent: {
            intentType: 'Teasing',
            intensity: 'LOW',
            reason: 'Banter',
            confidence: 0.85,
            sourceEvaluator: 'TeasingEvaluator',
            generatedAt: 1234567,
            duration: 3000,
            interruptible: true,
        },
        winningEvaluator: 'TeasingEvaluator',
        evaluatedEvaluators: [],
        evaluationDuration: 0.1,
        confidence: 0.85,
    },
    conversationDecision: {
        plan: {
            goal: 'Tease bob.',
            strategy: 'Say teasing remark.',
            tone: 'sarcastic_teasing',
            pacing: 'moderate',
            languageStyle: 'hinglish',
            dialogueStructure: 'Tease',
            topicProgression: ['tangent'],
            expectedOutcome: {
                desiredViewerFeeling: 'playful',
                desiredCommunityEffect: 'laugh',
                measurableSuccessCriteria: 'spam emotes',
            },
            interruptPolicy: 'SoftInterrupt',
        },
        selectedStrategy: 'Say teasing remark.',
        planningReason: 'Teasing matched',
        alternativeStrategies: ['BuildPlanForIntent_Conversation'],
        planningDuration: 0.2,
        confidence: 0.85,
    },
    creatorOverrides: {
        safetyLevel: 'standard',
        forbiddenWords: ['spammer'],
        dynamicDirectives: ['keep Hinglish blend high'],
    },
    runtimeMetadata: {
        version: '1.0.0',
        systemStatus: 'ok',
        elapsedMs: 60000,
        tickCount: 120,
    },
    speechStyle: {
        primaryLanguage: 'hinglish',
        allowedDialects: ['Mumbai slang'],
    },
    generatedAt: 9999,
};
const MOCK_REQUEST = {
    context: MOCK_CONTEXT,
    gatewayConfig: {
        provider: 'mock',
        timeoutMs: 5000, // generous timeout
        maxRetries: 3,
    },
    modelConfig: {
        modelName: 'gemini-1.5-flash',
        temperature: 0.7,
        maxTokens: 100,
    },
};
// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('PromptCompiler — Execution', () => {
    it('deterministically compiles identity details into system prompts', () => {
        const compiler = new PromptCompiler();
        const result1 = compiler.compile(MOCK_CONTEXT);
        const result2 = compiler.compile(MOCK_CONTEXT);
        expect(result1.systemInstruction).toBe(result2.systemInstruction);
        expect(result1.systemInstruction).toContain('Your name is Aria');
        expect(result1.systemInstruction).toContain('Your active emotion snap is "neutral"');
        expect(result1.systemInstruction).toContain('Active Goal: Tease bob');
        expect(result1.systemInstruction).toContain('CRITICAL CONSTRAINT: You are forbidden from saying any of the following words under any circumstances: spammer.');
    });
});
describe('LLMGateway — Routing & Normalization', () => {
    it('correctly routes to mock provider and normalizes execution response', async () => {
        const gateway = new LLMGateway();
        const result = await gateway.executeRequest(MOCK_REQUEST);
        expect(result.error).toBeUndefined();
        expect(result.response.text).toContain('Hello from Mock!');
        expect(result.response.metadata.providerName).toBe('mock');
        expect(result.response.usage.promptTokens).toBe(120);
        expect(result.response.metadata.latencyMs).toBeGreaterThanOrEqual(0);
    });
    it('exposes frozen immutable AIResponse snapshots', async () => {
        const gateway = new LLMGateway();
        const result = await gateway.executeRequest(MOCK_REQUEST);
        expect(Object.isFrozen(result.response)).toBe(true);
        expect(Object.isFrozen(result.response.usage)).toBe(true);
        expect(Object.isFrozen(result.response.metadata)).toBe(true);
        expect(() => {
            result.response.text = 'hacked';
        }).toThrow(TypeError);
        expect(() => {
            result.response.usage.totalTokens = 999;
        }).toThrow(TypeError);
    });
    it('diagnoses health status of registered providers', async () => {
        const gateway = new LLMGateway();
        const report = await gateway.diagnose();
        expect(report.mock).toBe(true);
    });
});
describe('LLMGateway — Timeout & Cancellation Handling', () => {
    it('aborts and triggers error on timeout limits exceeded', async () => {
        const gateway = new LLMGateway();
        // Configure mock provider request with tiny timeout (0ms) so latency triggers timeout path
        const requestWithTimeout = {
            ...MOCK_REQUEST,
            gatewayConfig: {
                provider: 'mock',
                timeoutMs: 0, // immediate timeout
                maxRetries: 1,
            },
        };
        const result = await gateway.executeRequest(requestWithTimeout);
        expect(result.error).toBeDefined();
        expect(result.error).toContain('timed out');
        expect(result.response.text).toBe('');
        expect(result.response.metadata.finishReason).toBe('error');
    });
});

import { describe, it, expect } from 'vitest';
import { ContextBuilder } from '../ContextBuilder.js';
// ---------------------------------------------------------------------------
// Mock Input Fixture
// ---------------------------------------------------------------------------
const MOCK_INPUT = {
    characterIdentity: {
        fullName: 'Aria Perform',
        stageName: 'Aria',
        age: 'Early 20s',
        culture: 'Indian-Global',
        languages: ['English', 'Hindi'],
        values: ['Respect'],
        longTermDreams: ['Community'],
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
        evaluatedEvaluators: [
            { name: 'FarewellEvaluator', matched: false },
            { name: 'TeasingEvaluator', matched: true },
        ],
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
};
// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('ContextBuilder — Assembly & Mapping', () => {
    it('correctly maps all fields into a unified ModelContext structure', () => {
        const builder = new ContextBuilder();
        const t0 = 888888;
        const context = builder.assembleContext(MOCK_INPUT, t0);
        expect(context.generatedAt).toBe(t0);
        expect(context.characterIdentity.fullName).toBe(MOCK_INPUT.characterIdentity.fullName);
        expect(context.emergentIdentity.favoriteGames).toEqual(MOCK_INPUT.emergentIdentity.favoriteGames);
        expect(context.characterState.streamContext.currentTopic).toBe(MOCK_INPUT.characterState.streamContext.currentTopic);
        expect(context.performanceDecision.winningEvaluator).toBe(MOCK_INPUT.performanceDecision.winningEvaluator);
        expect(context.conversationDecision.plan.tone).toBe(MOCK_INPUT.conversationDecision.plan.tone);
        expect(context.creatorOverrides.safetyLevel).toBe(MOCK_INPUT.creatorOverrides.safetyLevel);
        expect(context.runtimeMetadata.version).toBe(MOCK_INPUT.runtimeMetadata.version);
        expect(context.speechStyle.primaryLanguage).toBe(MOCK_INPUT.speechStyle.primaryLanguage);
    });
});
describe('ContextBuilder — Deep Immutability', () => {
    it('throws TypeError if consumer attempts to mutate nested structure values', () => {
        const builder = new ContextBuilder();
        const context = builder.assembleContext(MOCK_INPUT);
        expect(Object.isFrozen(context)).toBe(true);
        expect(Object.isFrozen(context.creatorOverrides)).toBe(true);
        expect(Object.isFrozen(context.creatorOverrides.forbiddenWords)).toBe(true);
        expect(Object.isFrozen(context.conversationDecision.plan.expectedOutcome)).toBe(true);
        expect(() => {
            context.generatedAt = 999;
        }).toThrow(TypeError);
        expect(() => {
            context.creatorOverrides.forbiddenWords[0] = 'hacker';
        }).toThrow(TypeError);
        expect(() => {
            context.conversationDecision.plan.expectedOutcome.desiredViewerFeeling = 'sad';
        }).toThrow(TypeError);
    });
});
describe('ContextBuilder — Determinism', () => {
    it('is completely deterministic', () => {
        const builder = new ContextBuilder();
        const t0 = 999111;
        const context1 = builder.assembleContext(MOCK_INPUT, t0);
        const context2 = builder.assembleContext(MOCK_INPUT, t0);
        expect(context1).toEqual(context2);
    });
});
describe('ContextBuilder — Performance Benchmark', () => {
    it('resolves assembly in under 1ms', () => {
        const builder = new ContextBuilder();
        const start = performance.now();
        for (let i = 0; i < 10000; i++) {
            builder.assembleContext(MOCK_INPUT, i * 10);
        }
        const end = performance.now();
        const totalTime = end - start;
        const averageTime = totalTime / 10000;
        expect(averageTime).toBeLessThan(1.0); // Satisfies <1ms latency target
    });
});

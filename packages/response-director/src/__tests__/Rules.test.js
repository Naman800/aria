import { describe, it, expect } from 'vitest';
import { ForbiddenWordsRule } from '../rules/ForbiddenWordsRule.js';
import { SafetyRule } from '../rules/SafetyRule.js';
import { ToneConsistencyRule } from '../rules/ToneConsistencyRule.js';
import { LengthLimitRule } from '../rules/LengthLimitRule.js';
import { RepetitionRule } from '../rules/RepetitionRule.js';
// ---------------------------------------------------------------------------
// Mock Context Fixture
// ---------------------------------------------------------------------------
const MOCK_CONTEXT = {
    characterIdentity: { fullName: 'Aria', stageName: 'Aria', age: '20', culture: 'Global', languages: [], values: [], longTermDreams: [] },
    emergentIdentity: { favoriteGames: [], favoriteGenres: [], favoriteCreators: [], catchphrases: [], emojis: [], streamRituals: [] },
    characterState: {
        isSuspended: false,
        performanceState: 'idle',
        focusTarget: 'chat',
        fatigue: 0.0,
        currentActivity: 'Idle',
        streamContext: { format: 'just_chatting', durationMs: 0, activeGoals: [] },
        emotion: { valence: 0.0, arousal: 0.0, currentEmotion: 'neutral', currentIntensity: 'LOW' },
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
// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('ForbiddenWordsRule', () => {
    it('passes on clean text', () => {
        const rule = new ForbiddenWordsRule();
        const result = rule.validate('This is a clean message.', MOCK_CONTEXT);
        expect(result.passed).toBe(true);
        expect(result.issue).toBeUndefined();
    });
    it('fails and returns error on forbidden words matches', () => {
        const rule = new ForbiddenWordsRule();
        const result = rule.validate('This contains a forbiddenword here.', MOCK_CONTEXT);
        expect(result.passed).toBe(false);
        expect(result.issue?.severity).toBe('error');
        expect(result.issue?.message).toContain('forbiddenword');
    });
});
describe('SafetyRule', () => {
    it('passes on safe text', () => {
        const rule = new SafetyRule();
        const result = rule.validate('I love streaming retro horror games.', MOCK_CONTEXT);
        expect(result.passed).toBe(true);
    });
    it('fails and returns error on controversial topic words matches', () => {
        const rule = new SafetyRule();
        const result = rule.validate('This is pure political propaganda.', MOCK_CONTEXT);
        expect(result.passed).toBe(false);
        expect(result.issue?.severity).toBe('error');
        expect(result.issue?.message).toContain('political propaganda');
    });
});
describe('ToneConsistencyRule', () => {
    it('passes on friendly_warm tone matching neutral emotion', () => {
        const rule = new ToneConsistencyRule();
        const result = rule.validate('Welcome back yaar! Let us play.', MOCK_CONTEXT);
        expect(result.passed).toBe(true);
    });
    it('fails on hostile vocabulary and returns error', () => {
        const rule = new ToneConsistencyRule();
        const result = rule.validate('Chatters shut up and listen to me.', MOCK_CONTEXT);
        expect(result.passed).toBe(false);
        expect(result.issue?.severity).toBe('error');
        expect(result.issue?.message).toContain('shut up');
    });
    it('flags warning on robotic AI phrases', () => {
        const rule = new ToneConsistencyRule();
        const result = rule.validate('As an AI language model, I cannot help you.', MOCK_CONTEXT);
        expect(result.passed).toBe(false);
        expect(result.issue?.severity).toBe('warning');
        expect(result.issue?.message).toContain('Robotic AI template');
    });
    it('flags warning on emotional discrepancies', () => {
        const rule = new ToneConsistencyRule();
        // Context has emotion: neutral. Let's configure custom context with expectedTone: teasing and emotion: sadness
        const customContext = {
            ...MOCK_CONTEXT,
            characterState: {
                ...MOCK_CONTEXT.characterState,
                emotion: {
                    ...MOCK_CONTEXT.characterState.emotion,
                    currentEmotion: 'frustration',
                },
            },
            conversationDecision: {
                ...MOCK_CONTEXT.conversationDecision,
                plan: {
                    ...MOCK_CONTEXT.conversationDecision.plan,
                    tone: 'sarcastic_teasing',
                },
            },
        };
        const result = rule.validate('Hello yaar.', customContext);
        expect(result.passed).toBe(false);
        expect(result.issue?.severity).toBe('warning');
        expect(result.issue?.message).toContain('mismatches current negative emotion');
    });
});
describe('LengthLimitRule', () => {
    it('passes on short concise sentences', () => {
        const rule = new LengthLimitRule();
        const result = rule.validate('Short response.', MOCK_CONTEXT);
        expect(result.passed).toBe(true);
    });
    it('flags warning if response word count exceeds limit', () => {
        const rule = new LengthLimitRule();
        const verboseText = 'word '.repeat(80); // 80 words
        const result = rule.validate(verboseText, MOCK_CONTEXT);
        expect(result.passed).toBe(false);
        expect(result.issue?.severity).toBe('warning');
    });
});
describe('RepetitionRule', () => {
    it('passes on diverse sentences list', () => {
        const rule = new RepetitionRule();
        const result = rule.validate('Sentence one. Sentence two. Sentence three.', MOCK_CONTEXT);
        expect(result.passed).toBe(true);
    });
    it('flags warning on duplicate sentences patterns', () => {
        const rule = new RepetitionRule();
        const result = rule.validate('Duplicate sentence here! Duplicate sentence here!', MOCK_CONTEXT);
        expect(result.passed).toBe(false);
        expect(result.issue?.severity).toBe('warning');
    });
});

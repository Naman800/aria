import { describe, it, expect } from 'vitest';
import { InMemoryStore } from '../store/InMemoryStore.js';
import { MemoryRepository } from '../store/MemoryRepository.js';
import { RetrievalEngine } from '../retrieval/RetrievalEngine.js';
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
        currentActivity: 'idle',
        streamContext: { format: 'just_chatting', durationMs: 0, activeGoals: [], currentTopic: 'valorant' },
        emotion: { valence: 0.0, arousal: 0.0, currentEmotion: 'excitement', currentIntensity: 'LOW' },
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
    creatorOverrides: { safetyLevel: 'standard', forbiddenWords: [], dynamicDirectives: [] },
    runtimeMetadata: { version: '1', systemStatus: 'ok', elapsedMs: 0, tickCount: 0 },
    speechStyle: { primaryLanguage: 'english', allowedDialects: [] },
    generatedAt: 0,
};
// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('RetrievalEngine & RelevanceScorer ranking', () => {
    it('retrieves and ranks candidate records based on relevance weights', async () => {
        const store = new InMemoryStore();
        const repo = new MemoryRepository(store);
        const engine = new RetrievalEngine(repo);
        const r1 = {
            id: 'mem-1',
            type: 'preference',
            content: 'Viewer enjoys Valorant shooter games.',
            importance: 0.8,
            confidence: 1.0,
            createdAt: 10000,
            updatedAt: 10000,
            lastAccessedAt: 10000,
            accessCount: 0,
            tags: ['valorant'],
            source: 'chat',
        };
        const r2 = {
            id: 'mem-2',
            type: 'preference',
            content: 'Viewer dislikes horror games.',
            importance: 0.4,
            confidence: 1.0,
            createdAt: 10000,
            updatedAt: 10000,
            lastAccessedAt: 10000,
            accessCount: 0,
            tags: ['horror'],
            source: 'chat',
        };
        await repo.addRecord(r1);
        await repo.addRecord(r2);
        // Query for 'valorant'
        const results = await engine.retrieve({ searchString: 'valorant' }, 12000);
        expect(results.length).toBe(2);
        // r1 matches 'valorant' keyword in content and has higher importance, so it should rank higher than r2
        expect(results[0].record.id).toBe('mem-1');
        expect(results[0].score).toBeGreaterThan(results[1].score);
        // Assert access metrics increments
        const recordOne = await repo.getRecord('mem-1');
        expect(recordOne?.accessCount).toBe(1);
    });
});

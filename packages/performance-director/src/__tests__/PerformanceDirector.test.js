import { describe, it, expect } from 'vitest';
import { PerformanceDirector } from '../PerformanceDirector.js';
// ---------------------------------------------------------------------------
// Helpers & Fixtures
// ---------------------------------------------------------------------------
const MOCK_BASE_CONTEXT = {
    characterState: {
        isSuspended: false,
        performanceState: 'idle',
        focusTarget: 'internal',
        fatigue: 0.0,
        currentActivity: 'Idle',
        streamContext: {
            format: 'just_chatting',
            durationMs: 5000,
            activeGoals: [],
        },
        emotion: {
            valence: 0.3,
            arousal: 0.0,
            currentEmotion: 'neutral',
            currentIntensity: 'LOW',
        },
    },
    idleDurationMs: 0,
    recentHistory: [],
};
function makeContext(overrides = {}) {
    return {
        ...MOCK_BASE_CONTEXT,
        ...overrides,
        characterState: {
            ...MOCK_BASE_CONTEXT.characterState,
            ...overrides.characterState,
            streamContext: {
                ...MOCK_BASE_CONTEXT.characterState.streamContext,
                ...overrides.characterState?.streamContext,
            },
            emotion: {
                ...MOCK_BASE_CONTEXT.characterState.emotion,
                ...overrides.characterState?.emotion,
            },
        },
    };
}
// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('PerformanceDirector — Initialization & Sorting', () => {
    it('sorts evaluators descending by priority once on construction', () => {
        const director = new PerformanceDirector();
        const evaluators = director.getEvaluators();
        expect(evaluators.length).toBeGreaterThan(1);
        for (let i = 0; i < evaluators.length - 1; i++) {
            expect(evaluators[i].priority).toBeGreaterThanOrEqual(evaluators[i + 1].priority);
        }
    });
    it('allows custom evaluator injection override', () => {
        const customEvaluator = {
            name: 'CustomTestEvaluator',
            priority: 999,
            matches: () => true,
            evaluate: (ctx, timestamp = Date.now()) => ({
                intentType: 'Celebration',
                intensity: 'HIGH',
                reason: 'Custom test',
                confidence: 1.0,
                sourceEvaluator: 'CustomTestEvaluator',
                generatedAt: timestamp,
                duration: 1000,
                interruptible: false,
            }),
        };
        const director = new PerformanceDirector({ evaluators: [customEvaluator] });
        expect(director.getEvaluators()).toHaveLength(1);
        expect(director.getEvaluators()[0].name).toBe('CustomTestEvaluator');
    });
});
describe('PerformanceDirector — Decision Routing & Priorities', () => {
    it('selects Conversation intent as ultimate fallback', () => {
        const director = new PerformanceDirector();
        const context = makeContext();
        const decision = director.decideIntent(context);
        expect(decision.intent.intentType).toBe('Conversation');
        expect(decision.winningEvaluator).toBe('ConversationEvaluator');
    });
    it('routes to Greeting when a viewer chats', () => {
        const director = new PerformanceDirector();
        const context = makeContext({
            activeViewer: { viewerId: 'user_1', tier: 'new' },
        });
        const decision = director.decideIntent(context);
        expect(decision.intent.intentType).toBe('Greeting');
        expect(decision.winningEvaluator).toBe('GreetingEvaluator');
    });
    it('routes to Teasing instead of Greeting when a regular viewer chats', () => {
        const director = new PerformanceDirector();
        const context = makeContext({
            activeViewer: { viewerId: 'regular_viewer', tier: 'regular' },
        });
        const decision = director.decideIntent(context);
        expect(decision.intent.intentType).toBe('Teasing');
        expect(decision.winningEvaluator).toBe('TeasingEvaluator');
    });
    it('routes to Reaction on high emotional arousal spikes', () => {
        const director = new PerformanceDirector();
        const context = makeContext({
            characterState: {
                ...MOCK_BASE_CONTEXT.characterState,
                emotion: {
                    valence: 0.1,
                    arousal: 0.8, // high arousal
                    currentEmotion: 'surprise',
                    currentIntensity: 'HIGH',
                },
            },
        });
        const decision = director.decideIntent(context);
        expect(decision.intent.intentType).toBe('Reaction');
        expect(decision.winningEvaluator).toBe('ReactionEvaluator');
    });
    it('routes to Silence Breaker when idle duration exceeds dead air threshold', () => {
        const director = new PerformanceDirector();
        const context = makeContext({
            idleDurationMs: 15000, // 15 seconds silent
        });
        const decision = director.decideIntent(context);
        expect(decision.intent.intentType).toBe('Silence Breaker');
        expect(decision.winningEvaluator).toBe('SilenceEvaluator');
    });
    it('routes to Farewell when stream context matches ending serious format', () => {
        const director = new PerformanceDirector();
        const context = makeContext({
            characterState: {
                ...MOCK_BASE_CONTEXT.characterState,
                streamContext: {
                    format: 'serious', // signals wrap up context
                    durationMs: 3600000, // 1 hour elapsed
                    activeGoals: [],
                },
            },
        });
        const decision = director.decideIntent(context);
        expect(decision.intent.intentType).toBe('Farewell');
        expect(decision.winningEvaluator).toBe('FarewellEvaluator');
    });
});
describe('PerformanceDirector — Constraints & History Decay', () => {
    it('applies CANNOT_TEASE_NEW_VIEWER constraint correctly', () => {
        // New chatters cannot be teased (Character_Bible protection)
        const context = makeContext({
            activeViewer: { viewerId: 'user_1', tier: 'new' },
        });
        // Greeting matches (priority 60), Teasing matches (priority 70) only if regular.
        // Since tier is 'new', teasing matches() returns false, greeting wins.
        const director = new PerformanceDirector();
        const decision = director.decideIntent(context);
        expect(decision.intent.intentType).toBe('Greeting');
    });
    it('decays Greeting into Conversation when repeated too many times', () => {
        const director = new PerformanceDirector();
        // Simulate 3 recent Greetings in the history
        const context = makeContext({
            activeViewer: { viewerId: 'user_1', tier: 'new' },
            recentHistory: [
                { intentType: 'Greeting', timestamp: 100 },
                { intentType: 'Greeting', timestamp: 200 },
                { intentType: 'Greeting', timestamp: 300 },
            ],
        });
        const decision = director.decideIntent(context);
        // Should skip Greeting (violates limit 3 constraint) and fall back to Conversation
        expect(decision.intent.intentType).toBe('Conversation');
    });
});
describe('PerformanceDirector — Determinism & Immutability', () => {
    it('is completely deterministic', () => {
        const director = new PerformanceDirector();
        const context = makeContext({
            activeViewer: { viewerId: 'user_1', tier: 'regular' },
        });
        const t0 = 999999;
        const d1 = director.decideIntent(context, t0);
        const d2 = director.decideIntent(context, t0);
        expect(d1.intent).toEqual(d2.intent);
        expect(d1.winningEvaluator).toBe(d2.winningEvaluator);
        expect(d1.evaluatedEvaluators).toEqual(d2.evaluatedEvaluators);
    });
    it('exposes frozen immutable PerformanceDecision snapshots', () => {
        const director = new PerformanceDirector();
        const context = makeContext();
        const decision = director.decideIntent(context);
        expect(Object.isFrozen(decision)).toBe(true);
        expect(Object.isFrozen(decision.intent)).toBe(true);
        expect(Object.isFrozen(decision.evaluatedEvaluators)).toBe(true);
        expect(() => {
            decision.confidence = 0.99;
        }).toThrow(TypeError);
        expect(() => {
            decision.intent.intentType = 'Celebration';
        }).toThrow(TypeError);
    });
});
describe('PerformanceDirector — Performance Benchmark', () => {
    it('resolves decider calculations in under 1ms', () => {
        const director = new PerformanceDirector();
        const context = makeContext({
            activeViewer: { viewerId: 'chatter_1', tier: 'regular' },
        });
        const start = performance.now();
        for (let i = 0; i < 10000; i++) {
            director.decideIntent(context, i * 10);
        }
        const end = performance.now();
        const totalTime = end - start;
        const averageTime = totalTime / 10000;
        expect(averageTime).toBeLessThan(1.0); // Less than 1ms decider latency target
    });
});

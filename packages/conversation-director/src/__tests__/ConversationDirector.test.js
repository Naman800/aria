import { describe, it, expect } from 'vitest';
import { ConversationDirector } from '../ConversationDirector.js';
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
            intentType: 'Conversation',
            intensity: 'LOW',
            reason: 'Banter',
            confidence: 0.8,
            sourceEvaluator: 'Fallback',
            generatedAt: 1234567,
            duration: 3000,
            interruptible: true,
        },
        winningEvaluator: 'ConversationEvaluator',
        evaluatedEvaluators: [],
        evaluationDuration: 0.1,
        confidence: 0.8,
    },
    conversationState: {
        currentTopic: {
            id: 'top_1',
            name: 'general_chat',
            status: 'Active',
            createdAt: 100,
            updatedAt: 200,
        },
        topicAge: 5000,
        currentSpeaker: 'Aria',
        silenceDuration: 0,
        conversationPhase: 'growing',
        turnCount: 5,
    },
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
        performanceDecision: {
            ...MOCK_BASE_CONTEXT.performanceDecision,
            ...overrides.performanceDecision,
            intent: {
                ...MOCK_BASE_CONTEXT.performanceDecision.intent,
                ...overrides.performanceDecision?.intent,
            },
        },
        conversationState: {
            ...MOCK_BASE_CONTEXT.conversationState,
            ...overrides.conversationState,
        },
    };
}
// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('ConversationDirector — Instantiation', () => {
    it('registers fallback builders by default', () => {
        const director = new ConversationDirector();
        const map = director.getBuildersMap();
        expect(map.size).toBeGreaterThan(3);
        expect(map.has('Greeting')).toBe(true);
        expect(map.has('Teasing')).toBe(true);
    });
    it('allows custom plan builders injection override', () => {
        const customBuilder = {
            intentType: 'Celebration',
            build: (ctx) => ({
                goal: 'Celebrate sponsorship.',
                strategy: 'Perform sponsor shoutout.',
                tone: 'hype_energetic',
                pacing: 'fast',
                languageStyle: 'english',
                dialogueStructure: 'Hype',
                topicProgression: ['sponsor'],
                expectedOutcome: {
                    desiredViewerFeeling: 'excited',
                    desiredCommunityEffect: 'raise engagement',
                    measurableSuccessCriteria: 'spam emotes',
                },
                interruptPolicy: 'Never',
            }),
        };
        const director = new ConversationDirector({ builders: [customBuilder] });
        expect(director.getBuildersMap().size).toBe(1);
        expect(director.getBuildersMap().has('Celebration')).toBe(true);
    });
});
describe('ConversationDirector — Routing Decisions', () => {
    it('selects fallback ConversationPlanBuilder correctly', () => {
        const director = new ConversationDirector();
        const context = makeContext();
        const decision = director.generateDecision(context);
        expect(decision.plan.goal).toBe('Maintain general conversation flow.');
        expect(decision.plan.tone).toBe('neutral_observant');
    });
    it('routes to Greeting plan when performance decision is Greeting', () => {
        const director = new ConversationDirector();
        const context = makeContext({
            performanceDecision: {
                ...MOCK_BASE_CONTEXT.performanceDecision,
                intent: {
                    ...MOCK_BASE_CONTEXT.performanceDecision.intent,
                    intentType: 'Greeting',
                    targetViewerId: 'chatter_bob',
                },
            },
        });
        const decision = director.generateDecision(context);
        expect(decision.plan.tone).toBe('friendly_warm');
        expect(decision.plan.goal).toContain('chatter_bob');
    });
    it('routes to Teasing plan when performance decision is Teasing', () => {
        const director = new ConversationDirector();
        const context = makeContext({
            performanceDecision: {
                ...MOCK_BASE_CONTEXT.performanceDecision,
                intent: {
                    ...MOCK_BASE_CONTEXT.performanceDecision.intent,
                    intentType: 'Teasing',
                    targetViewerId: 'regular_viewer',
                },
            },
        });
        const decision = director.generateDecision(context);
        expect(decision.plan.tone).toBe('sarcastic_teasing');
        expect(decision.plan.expectedOutcome.desiredViewerFeeling).toBe('playfully challenged and seen');
    });
    it('routes to Silence plan when performance decision is Silence Breaker', () => {
        const director = new ConversationDirector();
        const context = makeContext({
            performanceDecision: {
                ...MOCK_BASE_CONTEXT.performanceDecision,
                intent: {
                    ...MOCK_BASE_CONTEXT.performanceDecision.intent,
                    intentType: 'Silence Breaker',
                },
            },
        });
        const decision = director.generateDecision(context);
        expect(decision.plan.tone).toBe('neutral_observant');
        expect(decision.plan.interruptPolicy).toBe('ImmediateInterrupt');
    });
});
describe('ConversationDirector — Tone/Emotion Separation', () => {
    it('maps serious tone during serious formats, independent of positive valence', () => {
        const director = new ConversationDirector();
        const context = makeContext({
            characterState: {
                ...MOCK_BASE_CONTEXT.characterState,
                streamContext: {
                    format: 'serious', // Serious context format
                    durationMs: 5000,
                    activeGoals: [],
                },
                emotion: {
                    valence: 0.8, // high positive valence (happy)
                    arousal: 0.1,
                    currentEmotion: 'pride',
                    currentIntensity: 'MEDIUM',
                },
            },
        });
        const decision = director.generateDecision(context);
        // Tone should be thoughtful_serious (not warm/hype despite high valence)
        expect(decision.plan.tone).toBe('thoughtful_serious');
        expect(decision.plan.pacing).toBe('slow');
    });
});
describe('ConversationDirector — Callbacks & Topics models', () => {
    it('properly represents context with callbacks and completed topics', () => {
        const director = new ConversationDirector();
        const context = makeContext({
            conversationState: {
                currentTopic: {
                    id: 'topic_23',
                    name: 'previous_joke',
                    status: 'Completed',
                    createdAt: 50,
                    updatedAt: 100,
                },
                topicAge: 10000,
                currentSpeaker: 'Aria',
                silenceDuration: 0,
                conversationPhase: 'deepening',
                turnCount: 15,
                pendingCallback: {
                    id: 'cb_1',
                    type: 'unresolved_joke',
                    triggerKey: 'running_gag_1',
                    description: 'A joke waiting for chat answers.',
                    createdAt: 200,
                },
            },
        });
        const decision = director.generateDecision(context);
        expect(decision.plan.goal).toBe('Maintain general conversation flow.');
        // Check that we can map callbacks without breaking the decision logic
        expect(context.conversationState.pendingCallback?.type).toBe('unresolved_joke');
        expect(context.conversationState.currentTopic?.status).toBe('Completed');
    });
});
describe('ConversationDirector — Determinism & Immutability', () => {
    it('is completely deterministic', () => {
        const director = new ConversationDirector();
        const context = makeContext({
            performanceDecision: {
                ...MOCK_BASE_CONTEXT.performanceDecision,
                intent: {
                    ...MOCK_BASE_CONTEXT.performanceDecision.intent,
                    intentType: 'Teasing',
                },
            },
        });
        const t0 = 888888;
        const d1 = director.generateDecision(context, t0);
        const d2 = director.generateDecision(context, t0);
        expect(d1.plan).toEqual(d2.plan);
        expect(d1.selectedStrategy).toBe(d2.selectedStrategy);
        expect(d1.alternativeStrategies).toEqual(d2.alternativeStrategies);
    });
    it('exposes frozen immutable ConversationDecision snapshots', () => {
        const director = new ConversationDirector();
        const context = makeContext();
        const decision = director.generateDecision(context);
        expect(Object.isFrozen(decision)).toBe(true);
        expect(Object.isFrozen(decision.plan)).toBe(true);
        expect(Object.isFrozen(decision.plan.expectedOutcome)).toBe(true);
        expect(Object.isFrozen(decision.plan.topicProgression)).toBe(true);
        expect(() => {
            decision.confidence = 0.99;
        }).toThrow(TypeError);
        expect(() => {
            decision.plan.tone = 'hype_energetic';
        }).toThrow(TypeError);
    });
});
describe('ConversationDirector — Performance Benchmark', () => {
    it('resolves decision plans in under 1ms', () => {
        const director = new ConversationDirector();
        const context = makeContext({
            performanceDecision: {
                ...MOCK_BASE_CONTEXT.performanceDecision,
                intent: {
                    ...MOCK_BASE_CONTEXT.performanceDecision.intent,
                    intentType: 'Teasing',
                },
            },
        });
        const start = performance.now();
        for (let i = 0; i < 10000; i++) {
            director.generateDecision(context, i * 10);
        }
        const end = performance.now();
        const totalTime = end - start;
        const averageTime = totalTime / 10000;
        expect(averageTime).toBeLessThan(1.0); // Less than 1ms decider latency target
    });
});

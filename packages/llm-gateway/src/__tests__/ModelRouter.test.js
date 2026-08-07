import { describe, it, expect } from 'vitest';
import { ModelRouter } from '../router/ModelRouter.js';
import { LLMGateway } from '../LLMGateway.js';
// ---------------------------------------------------------------------------
// Mock KeySafes
// ---------------------------------------------------------------------------
class MockKeySafe {
    keys;
    constructor(keys) {
        this.keys = keys;
    }
    getKey(name) {
        return this.keys[name];
    }
}
// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('ModelRouter — Capability & Task Type Routing', () => {
    const providers = ['gemini', 'groq', 'openrouter', 'glm', 'opencodezen', 'ollama'];
    it('selects best route for chat format (highest registry priority)', () => {
        const router = new ModelRouter(providers);
        const target = router.selectBestRoute('just_chatting');
        expect(target).toBeDefined();
        // Default fallback order priority has gemini first (priority 10)
        expect(target?.providerName).toBe('gemini');
        expect(target?.modelName).toBe('gemini-2.5-flash');
    });
    it('filters based on required capabilities (e.g., vision)', () => {
        const router = new ModelRouter(providers);
        // Groq lacks vision (capabilities only chat, code). Gemini has vision.
        const target = router.selectBestRoute('just_chatting', ['vision']);
        expect(target).toBeDefined();
        expect(target?.providerName).toBe('gemini');
    });
    it('routes to coding target for coding task format', () => {
        const router = new ModelRouter(providers);
        const target = router.selectBestRoute('coding');
        // coding fallback is ['openrouter', 'groq', 'ollama']
        // openrouter priority=7, groq priority=9. So groq llama-3.3 wins
        expect(target).toBeDefined();
        expect(target?.providerName).toBe('groq');
    });
    it('routes to local ollama for offline task format', () => {
        const router = new ModelRouter(providers);
        const target = router.selectBestRoute('offline');
        expect(target).toBeDefined();
        expect(target?.providerName).toBe('ollama');
    });
});
describe('ModelRouter — Health Status & Cooldown Penalties', () => {
    const providers = ['gemini', 'groq', 'openrouter', 'glm', 'opencodezen', 'ollama'];
    it('bypasses provider in cooldown/tripped phase (falls back to next priority)', () => {
        const router = new ModelRouter(providers);
        const hmGemini = router.getHealthManager('gemini');
        // Simulate gemini failures to trip circuit
        const t0 = 10000;
        hmGemini?.recordFailure(t0);
        hmGemini?.recordFailure(t0);
        hmGemini?.recordFailure(t0); // Trips circuit (cooldown score -500)
        // selectBestRoute should bypass gemini (score degraded) and choose groq (next priority in fallback)
        const target = router.selectBestRoute('just_chatting', [], t0);
        expect(target).toBeDefined();
        expect(target?.providerName).toBe('groq');
    });
    it('bypasses provider if marked as dead/offline (availability = false)', () => {
        const router = new ModelRouter(providers);
        const hmGemini = router.getHealthManager('gemini');
        hmGemini?.setAvailability(false); // marked offline
        const target = router.selectBestRoute('just_chatting');
        expect(target?.providerName).toBe('groq'); // fell back
    });
    it('incorporates latency averages in scoring updates', () => {
        const router = new ModelRouter(providers);
        const hmGemini = router.getHealthManager('gemini');
        const hmGroq = router.getHealthManager('groq');
        // Gemini priority=10, Groq priority=9
        // record high latency for gemini (e.g. 1000ms), and low latency for groq (5ms)
        hmGemini?.recordSuccess(1000);
        hmGroq?.recordSuccess(5);
        const target = router.selectBestRoute('just_chatting');
        // Gemini: score = 100 (priority * 10) + 100 (health) + 50 (latency: 100 - 1000/20) = 250
        // Groq: score = 90 (priority * 10) + 100 (health) + 99.7 (latency) = 289.7
        // Groq should win because of high latency on Gemini!
        expect(target?.providerName).toBe('groq');
    });
});
describe('LLMGateway — Dynamic KeySafe fallback integration', () => {
    it('skips providers that lack key safe credentials', async () => {
        // Provide api key for groq but not gemini
        const keySafe = new MockKeySafe({
            groq: 'groq_test_api_key_123',
        });
        const gateway = new LLMGateway({ keySafe });
        const request = {
            context: {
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
                creatorOverrides: { safetyLevel: 'standard', forbiddenWords: [], dynamicDirectives: [] },
                runtimeMetadata: { version: '1', systemStatus: 'ok', elapsedMs: 0, tickCount: 0 },
                speechStyle: { primaryLanguage: 'english', allowedDialects: [] },
                generatedAt: 0,
            },
            gatewayConfig: {
                provider: 'auto', // triggers auto routed candidate
                timeoutMs: 5000,
                maxRetries: 1,
            },
            modelConfig: {
                modelName: 'auto',
                temperature: 0.7,
                maxTokens: 50,
            },
        };
        // Even though gemini has higher priority (10 vs 9), it has no key in keySafe.
        // So gemini isAvailable() returns false, router falls back to groq which is available.
        const result = await gateway.executeRequest(request);
        expect(result.error).toBeUndefined();
        expect(result.response.metadata.providerName).toBe('groq');
    });
});

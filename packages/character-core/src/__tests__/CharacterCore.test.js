import { describe, it, expect } from 'vitest';
import { CharacterCore } from '../CharacterCore.js';
// ---------------------------------------------------------------------------
// Mock Fixtures
// ---------------------------------------------------------------------------
const MOCK_IDENTITY = {
    fullName: 'Aria Perform',
    stageName: 'Aria',
    age: 'Early 20s',
    culture: 'Indian-Global',
    languages: ['English', 'Hindi', 'Hinglish'],
    values: ['Respect Viewers', 'Entertainment First'],
    longTermDreams: ['Build cozy community'],
};
const MOCK_EMERGENT = {
    favoriteGames: ['Silent Hill'],
    favoriteGenres: ['Horror'],
    favoriteCreators: ['CreatorX'],
    catchphrases: ['Kya baat kar rahe ho?'],
    emojis: ['✨'],
    streamRituals: ['Intro Sway'],
};
function createCore() {
    return new CharacterCore(MOCK_IDENTITY, MOCK_EMERGENT, 'just_chatting');
}
// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('CharacterCore — Instantiation', () => {
    it('correctly instantiates identity profile parameters', () => {
        const core = createCore();
        const identity = core.getIdentity();
        expect(identity.fullName).toBe(MOCK_IDENTITY.fullName);
        expect(identity.stageName).toBe(MOCK_IDENTITY.stageName);
        expect(identity.languages).toEqual(MOCK_IDENTITY.languages);
    });
    it('correctly instantiates emergent tastes', () => {
        const core = createCore();
        const emergent = core.getEmergentIdentity();
        expect(emergent.favoriteGames).toEqual(['Silent Hill']);
        expect(emergent.favoriteGenres).toEqual(['Horror']);
    });
    it('sets correct default state coordinates', () => {
        const core = createCore();
        const state = core.getState();
        expect(state.isSuspended).toBe(false);
        expect(state.performanceState).toBe('idle');
        expect(state.focusTarget).toBe('internal');
        expect(state.fatigue).toBe(0.0);
        expect(state.currentActivity).toBe('Idle');
        expect(state.streamContext.format).toBe('just_chatting');
        expect(state.streamContext.durationMs).toBe(0);
        expect(state.emotion.currentEmotion).toBe('neutral');
    });
});
describe('CharacterCore — State Mutators', () => {
    it('updates performanceState parameters', () => {
        const core = createCore();
        core.updatePerformanceState('thinking');
        expect(core.getState().performanceState).toBe('thinking');
    });
    it('updates attention focus target and clamps fatigue within bounds [0, 1]', () => {
        const core = createCore();
        core.updateAttention('chat', 0.5);
        let state = core.getState();
        expect(state.focusTarget).toBe('chat');
        expect(state.fatigue).toBe(0.5);
        // Over-clamp check
        core.updateAttention('game', 1.8);
        expect(core.getState().fatigue).toBe(1.0);
        // Under-clamp check
        core.updateAttention('game', -0.5);
        expect(core.getState().fatigue).toBe(0.0);
    });
    it('updates current active activity message', () => {
        const core = createCore();
        core.updateActivity('Streaming horror games');
        expect(core.getState().currentActivity).toBe('Streaming horror games');
    });
    it('toggles suspended mode state', () => {
        const core = createCore();
        core.setSuspended(true);
        expect(core.getState().isSuspended).toBe(true);
    });
});
describe('CharacterCore — Emergent Preferences', () => {
    it('appends unique new emergent tastes successfully', () => {
        const core = createCore();
        core.addEmergentTaste('games', 'Resident Evil');
        const emergent = core.getEmergentIdentity();
        expect(emergent.favoriteGames).toContain('Resident Evil');
        expect(emergent.favoriteGames).toHaveLength(2); // Silent Hill + Resident Evil
    });
    it('ignores duplicate tastes and empty strings', () => {
        const core = createCore();
        core.addEmergentTaste('games', 'Silent Hill'); // duplicate
        core.addEmergentTaste('games', '  '); // empty
        const emergent = core.getEmergentIdentity();
        expect(emergent.favoriteGames).toHaveLength(1);
    });
});
describe('CharacterCore — Viewer Familiarity', () => {
    it('defaults unfamiliar viewer tier lookup to "new"', () => {
        const core = createCore();
        expect(core.getViewerTier('unknown_chatter')).toBe('new');
    });
    it('saves and lookup familiarity tier rankings for viewers', () => {
        const core = createCore();
        core.setViewerTier('viewer_123', 'regular');
        expect(core.getViewerTier('viewer_123')).toBe('regular');
        core.setViewerTier('mod_456', 'moderator');
        expect(core.getViewerTier('mod_456')).toBe('moderator');
    });
});
describe('CharacterCore — Emotion Integration', () => {
    it('updates current emotion context from mock EmotionState structures', () => {
        const core = createCore();
        const mockEmotionState = {
            valence: 0.6,
            arousal: 0.8,
            baselineValence: 0.3,
            baselineArousal: 0.0,
            momentum: 2.0,
            lastUpdated: Date.now(),
            currentEmotion: 'excitement',
            currentIntensity: 'HIGH',
        };
        core.updateEmotion(mockEmotionState);
        const state = core.getState();
        expect(state.emotion.valence).toBe(0.6);
        expect(state.emotion.arousal).toBe(0.8);
        expect(state.emotion.currentEmotion).toBe('excitement');
        expect(state.emotion.currentIntensity).toBe('HIGH');
    });
});
describe('CharacterCore — Stream Context & Goals', () => {
    it('updates stream formats, duration, active topic and goals', () => {
        const core = createCore();
        core.updateStreamContext({
            format: 'gaming',
            durationMs: 3600000,
            currentTopic: 'Horror Game Boss',
            activeGoals: ['Beat boss under 3 deaths', 'Thank superchats'],
        });
        const state = core.getState();
        expect(state.streamContext.format).toBe('gaming');
        expect(state.streamContext.durationMs).toBe(3600000);
        expect(state.streamContext.currentTopic).toBe('Horror Game Boss');
        expect(state.streamContext.activeGoals).toEqual([
            'Beat boss under 3 deaths',
            'Thank superchats',
        ]);
    });
});
describe('CharacterCore — Deep Immutability', () => {
    it('throws TypeError if consumers try to mutate the state snapshot', () => {
        const core = createCore();
        const state = core.getState();
        expect(Object.isFrozen(state)).toBe(true);
        expect(Object.isFrozen(state.streamContext)).toBe(true);
        expect(Object.isFrozen(state.emotion)).toBe(true);
        expect(() => {
            state.fatigue = 0.9;
        }).toThrow(TypeError);
        expect(() => {
            state.streamContext.format = 'serious';
        }).toThrow(TypeError);
    });
    it('throws TypeError if consumers try to mutate the emergent preferences', () => {
        const core = createCore();
        const emergent = core.getEmergentIdentity();
        expect(Object.isFrozen(emergent)).toBe(true);
        expect(Object.isFrozen(emergent.favoriteGames)).toBe(true);
        expect(() => {
            emergent.favoriteGames[0] = 'HackerRE';
        }).toThrow(TypeError);
    });
});

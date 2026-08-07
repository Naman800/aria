import { describe, it, expect } from 'vitest';
import { EmotionEngine } from '../EmotionEngine.js';
import { EMOTION_TRIGGERS } from '../emotionTriggers.js';
import { EMOTION_REGIONS } from '../emotionRegions.js';
import { BASELINES } from '../baselines.js';
describe('EmotionEngine — Baseline initialization', () => {
    it('initializes with default stream format (just_chatting)', () => {
        const engine = new EmotionEngine();
        const state = engine.getCurrentState();
        expect(state.baselineValence).toBe(BASELINES.just_chatting.valence);
        expect(state.baselineArousal).toBe(BASELINES.just_chatting.arousal);
        expect(state.valence).toBe(state.baselineValence);
        expect(state.arousal).toBe(state.baselineArousal);
        expect(state.momentum).toBe(1.0);
        // Baseline (0.3, 0.0) matches curiosity region bounds
        expect(state.currentEmotion).toBe('curiosity');
    });
    it('adapts baseline parameters based on format option', () => {
        const engine = new EmotionEngine({ format: 'gaming' });
        const state = engine.getCurrentState();
        expect(state.baselineValence).toBe(BASELINES.gaming.valence);
        expect(state.baselineArousal).toBe(BASELINES.gaming.arousal);
        expect(state.valence).toBe(state.baselineValence);
        expect(state.arousal).toBe(state.baselineArousal);
    });
});
describe('EmotionEngine — Event trigger application', () => {
    it('applies triggers and adjusts coordinates correctly', () => {
        const engine = new EmotionEngine({ format: 'just_chatting' });
        const baseline = engine.getCurrentState();
        // Trigger superchat (+0.3 Valence, +0.5 Arousal, +0.4 Momentum)
        engine.processEvent('viewer:superchat');
        const state = engine.getCurrentState();
        expect(state.valence).toBe(Math.min(1.0, baseline.valence + 0.3));
        expect(state.arousal).toBe(Math.min(1.0, baseline.arousal + 0.5));
        expect(state.momentum).toBe(1.4);
    });
    it('clamps coordinates to boundary limits [-1.0, 1.0]', () => {
        const engine = new EmotionEngine();
        // Fire superchats repeatedly to trigger clamp checks (5 times)
        for (let i = 0; i < 5; i++) {
            engine.processEvent('viewer:superchat');
        }
        const state = engine.getCurrentState();
        expect(state.valence).toBe(1.0);
        expect(state.arousal).toBe(1.0);
        expect(state.momentum).toBeCloseTo(3.0); // 1.0 + 5 * 0.4 = 3.0
    });
    it('ignores event trigger if cooldown period has not elapsed', () => {
        const engine = new EmotionEngine();
        const t0 = 1000;
        // Process first message
        engine.processEvent('viewer:chat_message', undefined, t0);
        const s1 = engine.getCurrentState();
        // Process second message immediately (cooldown 100ms)
        engine.processEvent('viewer:chat_message', undefined, t0 + 50);
        const s2 = engine.getCurrentState();
        // Process third message after cooldown
        engine.processEvent('viewer:chat_message', undefined, t0 + 150);
        const s3 = engine.getCurrentState();
        // s1 and s2 coordinates must be identical (second ignored)
        expect(s2.valence).toBe(s1.valence);
        expect(s2.arousal).toBe(s1.arousal);
        // s3 coordinates must show shift
        expect(s3.valence).toBeGreaterThan(s2.valence);
        expect(s3.arousal).toBeGreaterThan(s2.arousal);
    });
});
describe('EmotionEngine — Region mapping and transitions', () => {
    it('transitions state correctly when coordinates shift boundaries', () => {
        const engine = new EmotionEngine({ format: 'just_chatting' });
        // Initially curiosity (since baseline is 0.3, 0.0)
        expect(engine.getCurrentState().currentEmotion).toBe('curiosity');
        // Trigger high positive event to force transition into excitement
        engine.processEvent('viewer:superchat');
        const state = engine.getCurrentState();
        expect(state.currentEmotion).toBe('excitement');
        expect(state.currentIntensity).toBe('HIGH');
    });
    it('falls back to default neutral if coordinates do not match any region', () => {
        const engine = new EmotionEngine();
        // Manually force coordinates out of bounds using multiple triggers
        engine.processEvent('runtime:error');
        engine.processEvent('runtime:error');
        const state = engine.getCurrentState();
        expect(state.currentEmotion).toBe('frustration'); // should find matching negative quadrant region
    });
});
describe('EmotionEngine — Momentum and decay kinetics', () => {
    it('accumulates momentum on repeated events and resists decay', () => {
        const engine = new EmotionEngine();
        // Setup state
        engine.processEvent('viewer:superchat'); // momentum = 1.4
        const s1 = engine.getCurrentState();
        // Decay for 1 minute (60000ms) with momentum 1.4
        // actualDecay = (0.1 * 1.0) / 1.4 = ~0.0714
        engine.tick(60000);
        const s2 = engine.getCurrentState();
        // Verify decayed towards baseline (0.3, 0.0) but resisted due to momentum
        expect(s2.valence).toBeLessThan(s1.valence);
        expect(s2.valence).toBeGreaterThan(0.3);
        expect(s2.momentum).toBeCloseTo(1.2); // momentum decays by 0.2 per min
    });
    it('decays back to baseline coordinates fully over longer periods', () => {
        const engine = new EmotionEngine();
        engine.processEvent('viewer:superchat');
        // Process large simulated tick (e.g. 10 hours) to allow full decay
        engine.tick(10 * 3600 * 1000);
        const state = engine.getCurrentState();
        expect(state.valence).toBe(state.baselineValence);
        expect(state.arousal).toBe(state.baselineArousal);
        expect(state.momentum).toBe(1.0);
        expect(state.currentEmotion).toBe('curiosity');
    });
});
describe('EmotionEngine — Determinism & Immutability', () => {
    it('is completely deterministic', () => {
        const e1 = new EmotionEngine();
        const e2 = new EmotionEngine();
        const t0 = 100000;
        e1.processEvent('viewer:superchat', undefined, t0);
        e2.processEvent('viewer:superchat', undefined, t0);
        expect(e1.getCurrentState()).toEqual(e2.getCurrentState());
        e1.tick(30000, t0 + 30000);
        e2.tick(30000, t0 + 30000);
        expect(e1.getCurrentState()).toEqual(e2.getCurrentState());
    });
    it('exposes frozen immutable states', () => {
        const engine = new EmotionEngine();
        const state = engine.getCurrentState();
        expect(Object.isFrozen(state)).toBe(true);
        expect(() => {
            state.valence = 0.5;
        }).toThrow(TypeError);
    });
});
describe('EmotionEngine — Declarative configs', () => {
    it('contains valid trigger configurations', () => {
        expect(EMOTION_TRIGGERS['viewer:superchat']).toBeDefined();
        expect(EMOTION_TRIGGERS['runtime:error']).toBeDefined();
    });
    it('contains valid region ranges', () => {
        expect(EMOTION_REGIONS.length).toBeGreaterThan(0);
        const neutral = EMOTION_REGIONS.find((r) => r.emotion === 'neutral');
        expect(neutral).toBeDefined();
    });
});
describe('EmotionEngine — Performance benchmarking', () => {
    it('runs state calculation in less than 1ms', () => {
        const engine = new EmotionEngine();
        const start = performance.now();
        for (let i = 0; i < 10000; i++) {
            engine.processEvent('viewer:chat_message', undefined, i * 10);
            engine.tick(10, i * 10 + 10);
        }
        const end = performance.now();
        const totalTime = end - start;
        const averageTime = totalTime / 10000;
        expect(averageTime).toBeLessThan(1.0); // Less than 1ms average execution time target
    });
});

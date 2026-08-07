import type { EmotionState } from '@aria/contracts';
import { type StreamFormat } from './baselines.js';
export interface EmotionEngineOptions {
    /** The baseline target profile to use. Defaults to 'just_chatting'. */
    format?: StreamFormat;
}
/**
 * EmotionEngine — Pure domain package driving Aria's emotional state transitions.
 *
 * Design constraints:
 *   1. Zero Event Bus dependency. The engine does not publish/subscribe to events.
 *   2. No global state / singleton. Callers instantiate and manage lifetime.
 *   3. Immutable output state via getCurrentState().
 *   4. Fully deterministic — accepts timestamp parameter overrides for time-based operations.
 *   5. Performance-focused (<1ms computation time).
 *
 * Implements:
 *   - 05_AI/Emotion_System.md (Valence/Arousal model, momentum, adaptation)
 *   - Sprint 3 Architectural Decisions (no EventBus, strong types, emotion regions, trigger config)
 */
export declare class EmotionEngine {
    private valence;
    private arousal;
    private baselineValence;
    private baselineArousal;
    private momentum;
    private lastUpdated;
    private currentEmotion;
    private currentIntensity;
    private readonly lastTriggerTimes;
    constructor(options?: EmotionEngineOptions);
    /**
     * Returns a snapshot of the current state.
     * Enforces immutability using Object.freeze.
     */
    getCurrentState(): Readonly<EmotionState>;
    /**
     * Process an incoming event trigger, adjusting valence/arousal coordinates
     * and accumulating momentum.
     *
     * @param eventType - The string identifier of the event.
     * @param _payload - Unused in this version, reserved for future payload-specific weight calculations.
     * @param timestamp - Clock timestamp in ms. Defaults to Date.now().
     */
    processEvent(eventType: string, _payload?: unknown, timestamp?: number): void;
    /**
     * Ticks the engine forward in time, decaying coordinates towards baseline
     * and decaying momentum resistance back to 1.0.
     *
     * @param deltaMs - Milliseconds elapsed since the last tick.
     * @param timestamp - Clock timestamp in ms. Defaults to Date.now().
     */
    tick(deltaMs: number, timestamp?: number): void;
    /**
     * Helper that checks coordinates against the declarative EMOTION_REGIONS map.
     * If coordinates sit exactly on boundaries or outside bounds, falls back
     * to the Neutral region or the last available region.
     */
    private updateActiveEmotion;
}

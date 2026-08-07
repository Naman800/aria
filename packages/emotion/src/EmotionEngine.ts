import type { EmotionState, EmotionType, EmotionIntensity } from '@aria/contracts';
import { EMOTION_REGIONS } from './emotionRegions.js';
import { EMOTION_TRIGGERS } from './emotionTriggers.js';
import { BASELINES, type StreamFormat } from './baselines.js';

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
export class EmotionEngine {
  private valence: number;
  private arousal: number;
  private baselineValence: number;
  private baselineArousal: number;
  private momentum: number = 1.0; // Decay resistance multiplier (1.0 = normal decay speed, max = 5.0)
  private lastUpdated: number;
  private currentEmotion: EmotionType = 'neutral';
  private currentIntensity: EmotionIntensity = 'LOW';

  // Cooldown tracker: eventType -> lastTriggerTime (ms)
  private readonly lastTriggerTimes = new Map<string, number>();

  constructor(options: EmotionEngineOptions = {}) {
    const format = options.format ?? 'just_chatting';
    const baseline = BASELINES[format] ?? BASELINES['just_chatting'];

    this.baselineValence = baseline.valence;
    this.baselineArousal = baseline.arousal;
    this.valence = this.baselineValence;
    this.arousal = this.baselineArousal;
    this.lastUpdated = Date.now();

    this.updateActiveEmotion();
  }

  /**
   * Returns a snapshot of the current state.
   * Enforces immutability using Object.freeze.
   */
  public getCurrentState(): Readonly<EmotionState> {
    return Object.freeze({
      valence: this.valence,
      arousal: this.arousal,
      baselineValence: this.baselineValence,
      baselineArousal: this.baselineArousal,
      momentum: this.momentum,
      lastUpdated: this.lastUpdated,
      currentEmotion: this.currentEmotion,
      currentIntensity: this.currentIntensity,
    });
  }

  /**
   * Process an incoming event trigger, adjusting valence/arousal coordinates
   * and accumulating momentum.
   *
   * @param eventType - The string identifier of the event.
   * @param _payload - Unused in this version, reserved for future payload-specific weight calculations.
   * @param timestamp - Clock timestamp in ms. Defaults to Date.now().
   */
  public processEvent(eventType: string, _payload?: unknown, timestamp = Date.now()): void {
    const trigger = EMOTION_TRIGGERS[eventType];
    if (!trigger) return;

    // Check trigger-specific cooldown
    if (trigger.cooldownMs !== undefined) {
      const lastTime = this.lastTriggerTimes.get(eventType) ?? 0;
      if (timestamp - lastTime < trigger.cooldownMs) {
        return; // Ignore event due to cooldown
      }
      this.lastTriggerTimes.set(eventType, timestamp);
    }

    // Apply delta and clamp to coordinates [-1.0, 1.0]
    this.valence = Math.max(-1.0, Math.min(1.0, this.valence + trigger.deltaValence));
    this.arousal = Math.max(-1.0, Math.min(1.0, this.arousal + trigger.deltaArousal));

    // Accumulate decay momentum (resistance cap at 5.0)
    this.momentum = Math.max(1.0, Math.min(5.0, this.momentum + trigger.momentumModifier));
    this.lastUpdated = timestamp;

    this.updateActiveEmotion();
  }

  /**
   * Ticks the engine forward in time, decaying coordinates towards baseline
   * and decaying momentum resistance back to 1.0.
   *
   * @param deltaMs - Milliseconds elapsed since the last tick.
   * @param timestamp - Clock timestamp in ms. Defaults to Date.now().
   */
  public tick(deltaMs: number, timestamp = Date.now()): void {
    this.lastUpdated = timestamp;
    if (deltaMs <= 0) return;

    // Convert milliseconds to fraction of a minute (decay rate is calculated per minute)
    const decayFactor = deltaMs / 60000;
    
    // Coordinates move toward baseline by 0.1 units per minute.
    // Momentum acts as decay resistance: decay speed is divided by momentum.
    const baseDecayRate = 0.1;
    const actualDecay = (baseDecayRate * decayFactor) / this.momentum;

    // Decay Valence toward baseline
    if (this.valence > this.baselineValence) {
      this.valence = Math.max(this.baselineValence, this.valence - actualDecay);
    } else if (this.valence < this.baselineValence) {
      this.valence = Math.min(this.baselineValence, this.valence + actualDecay);
    }

    // Decay Arousal toward baseline
    if (this.arousal > this.baselineArousal) {
      this.arousal = Math.max(this.baselineArousal, this.arousal - actualDecay);
    } else if (this.arousal < this.baselineArousal) {
      this.arousal = Math.min(this.baselineArousal, this.arousal + actualDecay);
    }

    // Decay Momentum back to baseline (1.0) by 0.2 units per minute
    const momentumDecayRate = 0.2;
    this.momentum = Math.max(1.0, this.momentum - momentumDecayRate * decayFactor);

    this.updateActiveEmotion();
  }

  /**
   * Helper that checks coordinates against the declarative EMOTION_REGIONS map.
   * If coordinates sit exactly on boundaries or outside bounds, falls back
   * to the Neutral region or the last available region.
   */
  private updateActiveEmotion(): void {
    let matched = EMOTION_REGIONS.find(
      (r) =>
        this.valence >= r.minValence &&
        this.valence <= r.maxValence &&
        this.arousal >= r.minArousal &&
        this.arousal <= r.maxArousal,
    );

    if (!matched) {
      // Fallback: search for explicit neutral region
      matched =
        EMOTION_REGIONS.find((r) => r.emotion === 'neutral') ??
        EMOTION_REGIONS[EMOTION_REGIONS.length - 1];
    }

    this.currentEmotion = matched.emotion;
    this.currentIntensity = matched.intensity;
  }
}

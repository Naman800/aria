import type { CharacterIdentity, EmergentIdentity, CharacterState, PerformanceState, FocusTarget, FamiliarityTier, StreamContext } from '@aria/contracts';
import type { EmotionState } from '@aria/contracts';
/**
 * CharacterCore — Pure domain class representing the live state of Aria.
 *
 * Design constraints:
 *   1. Zero Event Bus dependency. The engine does not publish or subscribe to events.
 *   2. No external I/O (no file system, network, or process access).
 *   3. Exposes read-only, deeply-immutable state snapshots via getState().
 *   4. Fully deterministic.
 *   5. Keeps memory clean and lightweight.
 *
 * Implements:
 *   - 01_Character/Character_Bible.md (Stable Identity, Tastes, Viewer tiers)
 *   - 06_Runtime/Runtime_Architecture.md §2 (Core AI decision-making state)
 *   - 06_Runtime/Animation_System.md §3 (Performance states & targets)
 */
export declare class CharacterCore {
    private readonly identity;
    private readonly emergentIdentity;
    private isSuspended;
    private performanceState;
    private focusTarget;
    private fatigue;
    private currentActivity;
    private streamFormat;
    private streamDurationMs;
    private currentTopic?;
    private readonly activeGoals;
    private emotionValence;
    private emotionArousal;
    private currentEmotion;
    private currentIntensity;
    private readonly viewerTiers;
    constructor(identity: CharacterIdentity, emergentIdentity: EmergentIdentity, initialFormat?: string);
    getIdentity(): CharacterIdentity;
    getEmergentIdentity(): Readonly<EmergentIdentity>;
    /**
     * Returns a frozen, deeply-immutable snapshot of the active state of Aria.
     */
    getState(): Readonly<CharacterState>;
    getViewerTier(viewerId: string): FamiliarityTier;
    updatePerformanceState(pState: PerformanceState): void;
    updateAttention(target: FocusTarget, fatigue: number): void;
    updateActivity(activity: string): void;
    updateEmotion(emotion: EmotionState): void;
    setViewerTier(viewerId: string, tier: FamiliarityTier): void;
    updateStreamContext(update: Partial<StreamContext>): void;
    addEmergentTaste(type: 'games' | 'genres' | 'creators' | 'catchphrases' | 'emojis' | 'rituals', item: string): void;
    setSuspended(suspended: boolean): void;
}

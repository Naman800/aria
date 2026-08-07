import type {
  CharacterIdentity,
  EmergentIdentity,
  CharacterState,
  PerformanceState,
  FocusTarget,
  FamiliarityTier,
  StreamContext,
} from '@aria/contracts';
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
export class CharacterCore {
  private readonly identity: CharacterIdentity;
  private readonly emergentIdentity: {
    favoriteGames: string[];
    favoriteGenres: string[];
    favoriteCreators: string[];
    catchphrases: string[];
    emojis: string[];
    streamRituals: string[];
  };

  private isSuspended = false;
  private performanceState: PerformanceState = 'idle';
  private focusTarget: FocusTarget = 'internal';
  private fatigue = 0.0;
  private currentActivity = 'Idle';
  
  // Stream context parameters
  private streamFormat: string;
  private streamDurationMs = 0;
  private currentTopic?: string;
  private readonly activeGoals: string[] = [];

  // Current active emotion (synced from Emotion Engine via host runtime)
  private emotionValence = 0.0;
  private emotionArousal = 0.0;
  private currentEmotion: import('@aria/contracts').EmotionType = 'neutral';
  private currentIntensity: import('@aria/contracts').EmotionIntensity = 'LOW';

  // Familiarity database (ViewerId -> FamiliarityTier)
  private readonly viewerTiers = new Map<string, FamiliarityTier>();

  constructor(
    identity: CharacterIdentity,
    emergentIdentity: EmergentIdentity,
    initialFormat = 'just_chatting',
  ) {
    this.identity = { ...identity };
    this.emergentIdentity = {
      favoriteGames: [...emergentIdentity.favoriteGames],
      favoriteGenres: [...emergentIdentity.favoriteGenres],
      favoriteCreators: [...emergentIdentity.favoriteCreators],
      catchphrases: [...emergentIdentity.catchphrases],
      emojis: [...emergentIdentity.emojis],
      streamRituals: [...emergentIdentity.streamRituals],
    };
    this.streamFormat = initialFormat;
  }

  // ── Accessors ─────────────────────────────────────────────────────────────

  public getIdentity(): CharacterIdentity {
    // Return a shallow copy of identity to ensure safety, although fields are readonly
    return { ...this.identity };
  }

  public getEmergentIdentity(): Readonly<EmergentIdentity> {
    // Return an immutable frozen view of emergent preferences
    return Object.freeze({
      favoriteGames: Object.freeze([...this.emergentIdentity.favoriteGames]),
      favoriteGenres: Object.freeze([...this.emergentIdentity.favoriteGenres]),
      favoriteCreators: Object.freeze([...this.emergentIdentity.favoriteCreators]),
      catchphrases: Object.freeze([...this.emergentIdentity.catchphrases]),
      emojis: Object.freeze([...this.emergentIdentity.emojis]),
      streamRituals: Object.freeze([...this.emergentIdentity.streamRituals]),
    });
  }

  /**
   * Returns a frozen, deeply-immutable snapshot of the active state of Aria.
   */
  public getState(): Readonly<CharacterState> {
    return Object.freeze({
      isSuspended: this.isSuspended,
      performanceState: this.performanceState,
      focusTarget: this.focusTarget,
      fatigue: this.fatigue,
      currentActivity: this.currentActivity,
      streamContext: Object.freeze({
        format: this.streamFormat,
        durationMs: this.streamDurationMs,
        currentTopic: this.currentTopic,
        activeGoals: Object.freeze([...this.activeGoals]),
      }),
      emotion: Object.freeze({
        valence: this.emotionValence,
        arousal: this.emotionArousal,
        currentEmotion: this.currentEmotion,
        currentIntensity: this.currentIntensity,
      }),
    });
  }

  public getViewerTier(viewerId: string): FamiliarityTier {
    return this.viewerTiers.get(viewerId) ?? 'new';
  }

  // ── Mutators ──────────────────────────────────────────────────────────────

  public updatePerformanceState(pState: PerformanceState): void {
    this.performanceState = pState;
  }

  public updateAttention(target: FocusTarget, fatigue: number): void {
    this.focusTarget = target;
    this.fatigue = Math.max(0.0, Math.min(1.0, fatigue));
  }

  public updateActivity(activity: string): void {
    this.currentActivity = activity;
  }

  public updateEmotion(emotion: EmotionState): void {
    this.emotionValence = emotion.valence;
    this.emotionArousal = emotion.arousal;
    this.currentEmotion = emotion.currentEmotion;
    this.currentIntensity = emotion.currentIntensity;
  }

  public setViewerTier(viewerId: string, tier: FamiliarityTier): void {
    this.viewerTiers.set(viewerId, tier);
  }

  public updateStreamContext(update: Partial<StreamContext>): void {
    if (update.format !== undefined) {
      this.streamFormat = update.format;
    }
    if (update.durationMs !== undefined) {
      this.streamDurationMs = Math.max(0, update.durationMs);
    }
    if (update.currentTopic !== undefined) {
      this.currentTopic = update.currentTopic;
    }
    if (update.activeGoals !== undefined) {
      this.activeGoals.length = 0;
      this.activeGoals.push(...update.activeGoals);
    }
  }

  public addEmergentTaste(
    type: 'games' | 'genres' | 'creators' | 'catchphrases' | 'emojis' | 'rituals',
    item: string,
  ): void {
    const cleanItem = item.trim();
    if (cleanItem === '') return;

    switch (type) {
      case 'games':
        if (!this.emergentIdentity.favoriteGames.includes(cleanItem)) {
          this.emergentIdentity.favoriteGames.push(cleanItem);
        }
        break;
      case 'genres':
        if (!this.emergentIdentity.favoriteGenres.includes(cleanItem)) {
          this.emergentIdentity.favoriteGenres.push(cleanItem);
        }
        break;
      case 'creators':
        if (!this.emergentIdentity.favoriteCreators.includes(cleanItem)) {
          this.emergentIdentity.favoriteCreators.push(cleanItem);
        }
        break;
      case 'catchphrases':
        if (!this.emergentIdentity.catchphrases.includes(cleanItem)) {
          this.emergentIdentity.catchphrases.push(cleanItem);
        }
        break;
      case 'emojis':
        if (!this.emergentIdentity.emojis.includes(cleanItem)) {
          this.emergentIdentity.emojis.push(cleanItem);
        }
        break;
      case 'rituals':
        if (!this.emergentIdentity.streamRituals.includes(cleanItem)) {
          this.emergentIdentity.streamRituals.push(cleanItem);
        }
        break;
    }
  }

  public setSuspended(suspended: boolean): void {
    this.isSuspended = suspended;
  }
}

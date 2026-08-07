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
    identity;
    emergentIdentity;
    isSuspended = false;
    performanceState = 'idle';
    focusTarget = 'internal';
    fatigue = 0.0;
    currentActivity = 'Idle';
    // Stream context parameters
    streamFormat;
    streamDurationMs = 0;
    currentTopic;
    activeGoals = [];
    // Current active emotion (synced from Emotion Engine via host runtime)
    emotionValence = 0.0;
    emotionArousal = 0.0;
    currentEmotion = 'neutral';
    currentIntensity = 'LOW';
    // Familiarity database (ViewerId -> FamiliarityTier)
    viewerTiers = new Map();
    constructor(identity, emergentIdentity, initialFormat = 'just_chatting') {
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
    getIdentity() {
        // Return a shallow copy of identity to ensure safety, although fields are readonly
        return { ...this.identity };
    }
    getEmergentIdentity() {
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
    getState() {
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
    getViewerTier(viewerId) {
        return this.viewerTiers.get(viewerId) ?? 'new';
    }
    // ── Mutators ──────────────────────────────────────────────────────────────
    updatePerformanceState(pState) {
        this.performanceState = pState;
    }
    updateAttention(target, fatigue) {
        this.focusTarget = target;
        this.fatigue = Math.max(0.0, Math.min(1.0, fatigue));
    }
    updateActivity(activity) {
        this.currentActivity = activity;
    }
    updateEmotion(emotion) {
        this.emotionValence = emotion.valence;
        this.emotionArousal = emotion.arousal;
        this.currentEmotion = emotion.currentEmotion;
        this.currentIntensity = emotion.currentIntensity;
    }
    setViewerTier(viewerId, tier) {
        this.viewerTiers.set(viewerId, tier);
    }
    updateStreamContext(update) {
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
    addEmergentTaste(type, item) {
        const cleanItem = item.trim();
        if (cleanItem === '')
            return;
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
    setSuspended(suspended) {
        this.isSuspended = suspended;
    }
}

/**
 * Declarative Emotion Regions.
 * Implements: Sprint 3 Architectural Decision #4 (Replace Quadrant Mapping with Emotion Regions)
 *
 * Each region maps a Valence/Arousal coordinate box to a typed EmotionType and EmotionIntensity.
 * Checked sequentially.
 */
export const EMOTION_REGIONS = [
    // ── High Arousal (Positive Valence) ───────────────────────────────────────
    {
        emotion: 'excitement',
        intensity: 'HIGH',
        minValence: 0.4,
        maxValence: 1.0,
        minArousal: 0.4,
        maxArousal: 1.0,
    },
    {
        emotion: 'pride',
        intensity: 'MEDIUM',
        minValence: 0.3,
        maxValence: 0.8,
        minArousal: 0.1,
        maxArousal: 0.4,
    },
    {
        emotion: 'amusement',
        intensity: 'MEDIUM',
        minValence: 0.2,
        maxValence: 0.7,
        minArousal: 0.2,
        maxArousal: 0.6,
    },
    // ── Low/Neutral Arousal (Positive Valence) ──────────────────────────────────
    {
        emotion: 'curiosity',
        intensity: 'LOW',
        minValence: 0.1,
        maxValence: 0.5,
        minArousal: -0.3,
        maxArousal: 0.1,
    },
    // ── High Arousal (Negative/Neutral Valence) ──────────────────────────────────
    {
        emotion: 'surprise',
        intensity: 'HIGH',
        minValence: -0.2,
        maxValence: 0.3,
        minArousal: 0.5,
        maxArousal: 1.0,
    },
    {
        emotion: 'frustration',
        intensity: 'HIGH',
        minValence: -1.0,
        maxValence: -0.1,
        minArousal: 0.3,
        maxArousal: 1.0,
    },
    {
        emotion: 'nervousness',
        intensity: 'MEDIUM',
        minValence: -0.5,
        maxValence: 0.0,
        minArousal: 0.1,
        maxArousal: 0.4,
    },
    // ── Low Arousal (Negative Valence) ─────────────────────────────────────────
    {
        emotion: 'embarrassment',
        intensity: 'MEDIUM',
        minValence: -0.7,
        maxValence: -0.1,
        minArousal: -0.4,
        maxArousal: 0.1,
    },
    {
        emotion: 'suspense',
        intensity: 'LOW',
        minValence: -0.4,
        maxValence: 0.1,
        minArousal: -0.9,
        maxArousal: -0.3,
    },
    // ── Default / Center Baseline ──────────────────────────────────────────────
    {
        emotion: 'neutral',
        intensity: 'LOW',
        minValence: -0.3,
        maxValence: 0.3,
        minArousal: -0.3,
        maxArousal: 0.3,
    },
];

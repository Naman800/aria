/**
 * Declarative Event Trigger Profiles.
 * Implements: Sprint 3 Architectural Decision #6 (Separate Event Trigger Profiles)
 *
 * Maps event types to their immediate Valence/Arousal adjustments and Momentum modifiers.
 */
export const EMOTION_TRIGGERS = {
    // Moderate positive engagement
    'viewer:chat_message': {
        eventType: 'viewer:chat_message',
        deltaValence: 0.02,
        deltaArousal: 0.04,
        momentumModifier: 0.01,
        cooldownMs: 100, // Debounce chat spam spikes
    },
    // High positive engagement
    'viewer:superchat': {
        eventType: 'viewer:superchat',
        deltaValence: 0.3,
        deltaArousal: 0.5,
        momentumModifier: 0.4,
    },
    // Welcoming new/returning viewers
    'viewer:join': {
        eventType: 'viewer:join',
        deltaValence: 0.05,
        deltaArousal: 0.05,
        momentumModifier: 0.03,
    },
    // Technical issues / interruptions (frustrating/alarming)
    'runtime:error': {
        eventType: 'runtime:error',
        deltaValence: -0.3,
        deltaArousal: 0.4,
        momentumModifier: 0.2,
    },
    // Stream starts (exciting baseline)
    'stream:started': {
        eventType: 'stream:started',
        deltaValence: 0.2,
        deltaArousal: 0.4,
        momentumModifier: 0.3,
    },
    // Stream ends (subdued/wind down)
    'stream:ended': {
        eventType: 'stream:ended',
        deltaValence: -0.1,
        deltaArousal: -0.3,
        momentumModifier: 0.0,
    },
};

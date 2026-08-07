/**
 * EmotionVoiceMapper.ts — Emotion to Voice Profile Mapping
 *
 * Translates discrete emotional states into Provider-independent
 * EmotionVoiceProfiles, defining speed, pitch, volume, and pacing.
 */
import type { EmotionVoiceProfile } from '@aria/contracts';
/**
 * Maps abstract emotion names to generic voice profiles.
 * These act as the default modifiers for speech synthesis.
 */
export declare class EmotionVoiceMapper {
    private static readonly PROFILES;
    /**
     * Retrieve the voice profile for a given emotion.
     * Falls back to Neutral if the emotion is unknown.
     */
    static getProfile(emotion: string): EmotionVoiceProfile;
}

import type { EmotionType, EmotionIntensity } from '../emotions/types.js';
export type PerformanceState = 'idle' | 'listening' | 'reading_chat' | 'thinking' | 'speaking';
export type FocusTarget = 'chat' | 'game' | 'internal' | 'creator';
export type FamiliarityTier = 'new' | 'occasional' | 'regular' | 'veteran' | 'moderator' | 'supporter';
/** Stable Identity values — permanent and immutable (Character_Bible.md). */
export interface CharacterIdentity {
    readonly fullName: string;
    readonly stageName: string;
    readonly age: string;
    readonly culture: string;
    readonly languages: readonly string[];
    readonly values: readonly string[];
    readonly longTermDreams: readonly string[];
}
/** Tastes and preferences discovered through streaming experience (Emergent Identity). */
export interface EmergentIdentity {
    readonly favoriteGames: readonly string[];
    readonly favoriteGenres: readonly string[];
    readonly favoriteCreators: readonly string[];
    readonly catchphrases: readonly string[];
    readonly emojis: readonly string[];
    readonly streamRituals: readonly string[];
}
export interface StreamContext {
    readonly format: string;
    readonly durationMs: number;
    readonly currentTopic?: string;
    readonly activeGoals: readonly string[];
}
export interface CharacterState {
    readonly isSuspended: boolean;
    readonly performanceState: PerformanceState;
    readonly focusTarget: FocusTarget;
    readonly fatigue: number;
    readonly currentActivity: string;
    readonly streamContext: StreamContext;
    readonly emotion: {
        readonly valence: number;
        readonly arousal: number;
        readonly currentEmotion: EmotionType;
        readonly currentIntensity: EmotionIntensity;
    };
}

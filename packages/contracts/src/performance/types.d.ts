import type { EmotionIntensity } from '../emotions/types.js';
import type { CharacterState, FamiliarityTier } from '../character/types.js';
export type HighLevelIntentType = 'Greeting' | 'Conversation' | 'Storytelling' | 'Comedy' | 'Observation' | 'Reflection' | 'Reaction' | 'Teasing' | 'Silence Breaker' | 'Celebration' | 'Farewell';
export interface HighLevelIntent {
    readonly intentType: HighLevelIntentType;
    readonly intensity: EmotionIntensity;
    readonly targetViewerId?: string;
    readonly reason: string;
    readonly confidence: number;
    readonly sourceEvaluator: string;
    readonly generatedAt: number;
    readonly duration: number;
    readonly interruptible: boolean;
}
export interface PerformanceDecision {
    readonly intent: HighLevelIntent;
    readonly winningEvaluator: string;
    readonly evaluatedEvaluators: readonly {
        readonly name: string;
        readonly matched: boolean;
    }[];
    readonly evaluationDuration: number;
    readonly confidence: number;
}
export interface IntentHistoryEntry {
    readonly intentType: HighLevelIntentType;
    readonly timestamp: number;
}
export interface PerformanceContext {
    readonly characterState: CharacterState;
    readonly activeViewer?: {
        readonly viewerId: string;
        readonly tier: FamiliarityTier;
    };
    readonly idleDurationMs: number;
    readonly recentHistory: readonly IntentHistoryEntry[];
}

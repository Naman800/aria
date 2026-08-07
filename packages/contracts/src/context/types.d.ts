import type { CharacterIdentity, EmergentIdentity, CharacterState } from '../character/types.js';
import type { PerformanceDecision } from '../performance/types.js';
import type { ConversationDecision } from '../conversation/types.js';
export interface CreatorOverrides {
    readonly safetyLevel: 'strict' | 'standard' | 'relaxed';
    readonly forbiddenWords: readonly string[];
    readonly dynamicDirectives: readonly string[];
}
export interface RuntimeMetadata {
    readonly version: string;
    readonly systemStatus: 'ok' | 'degraded' | 'error';
    readonly elapsedMs: number;
    readonly tickCount: number;
}
export interface SpeechStyleConfig {
    readonly primaryLanguage: string;
    readonly allowedDialects: readonly string[];
}
export interface ModelContext {
    readonly characterIdentity: CharacterIdentity;
    readonly emergentIdentity: EmergentIdentity;
    readonly characterState: CharacterState;
    readonly performanceDecision: PerformanceDecision;
    readonly conversationDecision: ConversationDecision;
    readonly creatorOverrides: CreatorOverrides;
    readonly runtimeMetadata: RuntimeMetadata;
    readonly speechStyle: SpeechStyleConfig;
    readonly generatedAt: number;
}
export interface ContextBuilderInput {
    readonly characterIdentity: CharacterIdentity;
    readonly emergentIdentity: EmergentIdentity;
    readonly characterState: CharacterState;
    readonly performanceDecision: PerformanceDecision;
    readonly conversationDecision: ConversationDecision;
    readonly creatorOverrides: CreatorOverrides;
    readonly runtimeMetadata: RuntimeMetadata;
    readonly speechStyle: SpeechStyleConfig;
}

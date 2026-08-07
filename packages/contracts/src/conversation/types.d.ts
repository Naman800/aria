import type { PerformanceDecision } from '../performance/types.js';
import type { CharacterState } from '../character/types.js';
export type TopicStatus = 'Active' | 'Paused' | 'Completed' | 'Abandoned';
export interface Topic {
    readonly id: string;
    readonly name: string;
    readonly status: TopicStatus;
    readonly createdAt: number;
    readonly updatedAt: number;
}
export type CallbackType = 'unresolved_joke' | 'story_callback' | 'unanswered_question' | 'promise' | 'running_gag';
export interface ConversationCallback {
    readonly id: string;
    readonly type: CallbackType;
    readonly triggerKey: string;
    readonly description: string;
    readonly createdAt: number;
}
export type ConversationPhase = 'opening' | 'growing' | 'deepening' | 'participating' | 'transitioning' | 'ending';
export interface ConversationState {
    readonly currentTopic?: Topic;
    readonly activeThread?: string;
    readonly topicAge: number;
    readonly currentSpeaker: string;
    readonly pendingCallback?: ConversationCallback;
    readonly silenceDuration: number;
    readonly conversationPhase: ConversationPhase;
    readonly turnCount: number;
}
export type PacingType = 'slow' | 'moderate' | 'fast' | 'dramatic_pause';
export type LanguageStyleType = 'english' | 'hindi' | 'hinglish';
export type ConversationalTone = 'friendly_warm' | 'sarcastic_teasing' | 'thoughtful_serious' | 'hype_energetic' | 'neutral_observant';
export type InterruptPolicy = 'Never' | 'SoftInterrupt' | 'ImmediateInterrupt' | 'Queue' | 'Ignore';
export interface ConversationOutcome {
    readonly desiredViewerFeeling: string;
    readonly desiredCommunityEffect: string;
    readonly measurableSuccessCriteria: string;
}
export interface ConversationPlan {
    readonly goal: string;
    readonly strategy: string;
    readonly tone: ConversationalTone;
    readonly pacing: PacingType;
    readonly languageStyle: LanguageStyleType;
    readonly dialogueStructure: string;
    readonly topicProgression: readonly string[];
    readonly expectedOutcome: ConversationOutcome;
    readonly interruptPolicy: InterruptPolicy;
}
export interface ConversationDecision {
    readonly plan: ConversationPlan;
    readonly selectedStrategy: string;
    readonly planningReason: string;
    readonly alternativeStrategies: readonly string[];
    readonly planningDuration: number;
    readonly confidence: number;
}
export interface ConversationDirectorContext {
    readonly characterState: CharacterState;
    readonly performanceDecision: PerformanceDecision;
    readonly conversationState: ConversationState;
    readonly lastPlan?: ConversationPlan;
}

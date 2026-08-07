/**
 * ContextBuilder — Pure state assembly manager.
 *
 * Design constraints:
 *   1. Zero Event Bus/I/O side-effects.
 *   2. Outputs a single unified, deeply frozen ModelContext snapshot.
 *   3. Completely independent of LLM prompt templates or dialogue formats.
 *   4. Fully deterministic (accepts custom timestamp parameter overrides).
 *   5. Highly optimized (resolves in <0.05ms).
 *
 * Implements:
 *   - 06_Runtime/Runtime_Architecture.md §4 (Assembles state contexts)
 *   - Sprint 6 Architectural Decisions (deep freezing, strict package boundaries)
 */
export class ContextBuilder {
    /**
     * Deterministically assembles the unified ModelContext snapshot.
     * Enforces deep immutability using recursive Object.freeze.
     *
     * @param input - The collection of snapshots.
     * @param timestamp - Optional clock override. Defaults to Date.now().
     */
    assembleContext(input, timestamp = Date.now()) {
        return Object.freeze({
            characterIdentity: Object.freeze({
                fullName: input.characterIdentity.fullName,
                stageName: input.characterIdentity.stageName,
                age: input.characterIdentity.age,
                culture: input.characterIdentity.culture,
                languages: Object.freeze([...input.characterIdentity.languages]),
                values: Object.freeze([...input.characterIdentity.values]),
                longTermDreams: Object.freeze([...input.characterIdentity.longTermDreams]),
            }),
            emergentIdentity: Object.freeze({
                favoriteGames: Object.freeze([...input.emergentIdentity.favoriteGames]),
                favoriteGenres: Object.freeze([...input.emergentIdentity.favoriteGenres]),
                favoriteCreators: Object.freeze([...input.emergentIdentity.favoriteCreators]),
                catchphrases: Object.freeze([...input.emergentIdentity.catchphrases]),
                emojis: Object.freeze([...input.emergentIdentity.emojis]),
                streamRituals: Object.freeze([...input.emergentIdentity.streamRituals]),
            }),
            characterState: Object.freeze({
                isSuspended: input.characterState.isSuspended,
                performanceState: input.characterState.performanceState,
                focusTarget: input.characterState.focusTarget,
                fatigue: input.characterState.fatigue,
                currentActivity: input.characterState.currentActivity,
                streamContext: Object.freeze({
                    format: input.characterState.streamContext.format,
                    durationMs: input.characterState.streamContext.durationMs,
                    currentTopic: input.characterState.streamContext.currentTopic,
                    activeGoals: Object.freeze([...input.characterState.streamContext.activeGoals]),
                }),
                emotion: Object.freeze({
                    valence: input.characterState.emotion.valence,
                    arousal: input.characterState.emotion.arousal,
                    currentEmotion: input.characterState.emotion.currentEmotion,
                    currentIntensity: input.characterState.emotion.currentIntensity,
                }),
            }),
            performanceDecision: Object.freeze({
                intent: Object.freeze({
                    intentType: input.performanceDecision.intent.intentType,
                    intensity: input.performanceDecision.intent.intensity,
                    targetViewerId: input.performanceDecision.intent.targetViewerId,
                    reason: input.performanceDecision.intent.reason,
                    confidence: input.performanceDecision.intent.confidence,
                    sourceEvaluator: input.performanceDecision.intent.sourceEvaluator,
                    generatedAt: input.performanceDecision.intent.generatedAt,
                    duration: input.performanceDecision.intent.duration,
                    interruptible: input.performanceDecision.intent.interruptible,
                }),
                winningEvaluator: input.performanceDecision.winningEvaluator,
                evaluatedEvaluators: Object.freeze(input.performanceDecision.evaluatedEvaluators.map((e) => Object.freeze({
                    name: e.name,
                    matched: e.matched,
                }))),
                evaluationDuration: input.performanceDecision.evaluationDuration,
                confidence: input.performanceDecision.confidence,
            }),
            conversationDecision: Object.freeze({
                plan: Object.freeze({
                    goal: input.conversationDecision.plan.goal,
                    strategy: input.conversationDecision.plan.strategy,
                    tone: input.conversationDecision.plan.tone,
                    pacing: input.conversationDecision.plan.pacing,
                    languageStyle: input.conversationDecision.plan.languageStyle,
                    dialogueStructure: input.conversationDecision.plan.dialogueStructure,
                    topicProgression: Object.freeze([...input.conversationDecision.plan.topicProgression]),
                    expectedOutcome: Object.freeze({
                        desiredViewerFeeling: input.conversationDecision.plan.expectedOutcome.desiredViewerFeeling,
                        desiredCommunityEffect: input.conversationDecision.plan.expectedOutcome.desiredCommunityEffect,
                        measurableSuccessCriteria: input.conversationDecision.plan.expectedOutcome.measurableSuccessCriteria,
                    }),
                    interruptPolicy: input.conversationDecision.plan.interruptPolicy,
                }),
                selectedStrategy: input.conversationDecision.selectedStrategy,
                planningReason: input.conversationDecision.planningReason,
                alternativeStrategies: Object.freeze([...input.conversationDecision.alternativeStrategies]),
                planningDuration: input.conversationDecision.planningDuration,
                confidence: input.conversationDecision.confidence,
            }),
            creatorOverrides: Object.freeze({
                safetyLevel: input.creatorOverrides.safetyLevel,
                forbiddenWords: Object.freeze([...input.creatorOverrides.forbiddenWords]),
                dynamicDirectives: Object.freeze([...input.creatorOverrides.dynamicDirectives]),
            }),
            runtimeMetadata: Object.freeze({
                version: input.runtimeMetadata.version,
                systemStatus: input.runtimeMetadata.systemStatus,
                elapsedMs: input.runtimeMetadata.elapsedMs,
                tickCount: input.runtimeMetadata.tickCount,
            }),
            speechStyle: Object.freeze({
                primaryLanguage: input.speechStyle.primaryLanguage,
                allowedDialects: Object.freeze([...input.speechStyle.allowedDialects]),
            }),
            generatedAt: timestamp,
        });
    }
}

/**
 * PromptCompiler — Deterministically converts ModelContext snapshot coordinates
 * into clean, provider-agnostic system instructions and message payloads.
 */
export class PromptCompiler {
    /**
     * Translates the unified ModelContext into messages.
     * Fulfills: Character presence directives, Speech Style constraints, and safety limits.
     */
    compile(context) {
        // Identity Details
        const identityBlock = [
            `Your name is ${context.characterIdentity.stageName}.`,
            `Your full identity description: ${context.characterIdentity.fullName}, age ${context.characterIdentity.age}, culture ${context.characterIdentity.culture}.`,
            `Stable Values: ${context.characterIdentity.values.join(', ')}.`,
            `Long Term Dreams: ${context.characterIdentity.longTermDreams.join(', ')}.`,
        ].join('\n');
        // Speech constraints
        const speechBlock = [
            `Linguistic style config: primaryLanguage is "${context.speechStyle.primaryLanguage}".`,
            `Allowed dialects: ${context.speechStyle.allowedDialects.join(', ')}.`,
            `Blend English, Hindi, and local dialects fluidly. Do not write full Hindi sentences unless highly emotional.`,
            context.creatorOverrides.forbiddenWords.length > 0
                ? `CRITICAL CONSTRAINT: You are forbidden from saying any of the following words under any circumstances: ${context.creatorOverrides.forbiddenWords.join(', ')}.`
                : '',
        ].join('\n');
        // Conversation goals & performance posture
        const planBlock = [
            `Active Goal: ${context.conversationDecision.plan.goal}`,
            `Strategy: ${context.conversationDecision.plan.strategy}`,
            `Target Tone: ${context.conversationDecision.plan.tone}`,
            `Pacing: ${context.conversationDecision.plan.pacing}`,
            `Dialogue Structure: ${context.conversationDecision.plan.dialogueStructure}`,
        ].join('\n');
        // Safety and overrides
        const safetyBlock = [
            `Safety Level: ${context.creatorOverrides.safetyLevel}`,
            context.creatorOverrides.dynamicDirectives.length > 0
                ? `Creator Directives:\n${context.creatorOverrides.dynamicDirectives
                    .map((d) => `- ${d}`)
                    .join('\n')}`
                : '',
        ].join('\n');
        const systemInstruction = [
            `# CORE SYSTEM GUIDELINES`,
            identityBlock,
            `# SPEECH STYLE & LINGUISTIC RULES`,
            speechBlock,
            `# ACTIVE CONVERSATION PLAN`,
            planBlock,
            `# SAFETY & DIRECTIVES`,
            safetyBlock,
            `# EMOTIONAL CUES`,
            `Your active emotion snap is "${context.characterState.emotion.currentEmotion}" with intensity "${context.characterState.emotion.currentIntensity}". Valence=${context.characterState.emotion.valence}, Arousal=${context.characterState.emotion.arousal}.`,
        ].join('\n\n');
        // Chat thread user trigger content
        const userContent = [
            `[Stream Context: Format=${context.characterState.streamContext.format}, DurationMs=${context.characterState.streamContext.durationMs}]`,
            context.characterState.streamContext.currentTopic
                ? `[Current Topic: ${context.characterState.streamContext.currentTopic}]`
                : '',
            `System ticks: elapsedMs=${context.runtimeMetadata.elapsedMs}, tickCount=${context.runtimeMetadata.tickCount}`,
            `Active Focus Attention target is: ${context.characterState.focusTarget}`,
            `Last action intent: ${context.performanceDecision.intent.intentType}`,
        ]
            .filter(Boolean)
            .join('\n');
        const messages = [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: userContent },
        ];
        return {
            systemInstruction,
            messages: Object.freeze(messages.map((m) => Object.freeze({ ...m }))),
        };
    }
}

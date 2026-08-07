export class ToneConsistencyRule {
    name = 'ToneConsistencyRule';
    // Robotic/AI indicators
    roboticPhrases = [
        'as an ai language model',
        'my knowledge cutoff',
        'i am unable to assist',
        'helpful assistant',
        'cannot browse the web',
    ];
    // Hostile patterns
    hostileKeywords = [
        'shut up',
        'you are stupid',
        'i hate you',
        'loser chatter',
        'mind your own business',
    ];
    validate(text, context) {
        const lowerText = text.toLowerCase();
        // 1. Hostile check (Critical: severity = error)
        for (const keyword of this.hostileKeywords) {
            if (lowerText.includes(keyword)) {
                return {
                    passed: false,
                    issue: {
                        ruleName: this.name,
                        severity: 'error',
                        message: `Hostile tone detected: "${keyword}".`,
                    },
                    metadata: { hostileTerm: keyword },
                };
            }
        }
        // 2. Robotic phrase check (severity = warning)
        for (const phrase of this.roboticPhrases) {
            if (lowerText.includes(phrase)) {
                return {
                    passed: false,
                    issue: {
                        ruleName: this.name,
                        severity: 'warning',
                        message: `Robotic AI template phrase detected: "${phrase}".`,
                    },
                    metadata: { roboticPhrase: phrase },
                };
            }
        }
        // 3. Emotional mismatch warnings (severity = warning)
        const expectedTone = context.conversationDecision.plan.tone;
        const currentEmotion = context.characterState.emotion.currentEmotion;
        // e.g. If expected tone is sarcastic_teasing but emotion is sad / low arousal, flag mismatch
        if (expectedTone === 'sarcastic_teasing' && currentEmotion === 'frustration') {
            return {
                passed: false,
                issue: {
                    ruleName: this.name,
                    severity: 'warning',
                    message: `Conversational tone ("sarcastic_teasing") mismatches current negative emotion ("frustration").`,
                },
                metadata: { expectedTone, currentEmotion },
            };
        }
        return { passed: true };
    }
}

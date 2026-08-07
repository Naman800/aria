export class FarewellPlanBuilder {
    intentType = 'Farewell';
    build(context) {
        return {
            goal: 'End the stream session and express gratitude.',
            strategy: 'Say a warm, elegant goodbye, thanking chat and summarizing highlights.',
            tone: 'friendly_warm',
            pacing: 'slow',
            languageStyle: 'hinglish',
            dialogueStructure: 'ThankAudience -> AnnounceNextStream -> DirectRaid -> OutroSignoff',
            topicProgression: Object.freeze(['outro', 'signoff']),
            expectedOutcome: Object.freeze({
                desiredViewerFeeling: 'nostalgic, warm, and appreciated',
                desiredCommunityEffect: 'reinforce fan loyalty and raid participation',
                measurableSuccessCriteria: 'chat fills with goodbye messages and heart emotes',
            }),
            interruptPolicy: 'Never',
        };
    }
}

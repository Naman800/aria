export class GreetingPlanBuilder {
    intentType = 'Greeting';
    build(context) {
        const viewerName = context.performanceDecision.intent.targetViewerId ?? 'Viewer';
        return {
            goal: `Welcome the viewer "${viewerName}" to the stream.`,
            strategy: 'Say a friendly hello in Hinglish and ask how they are doing.',
            tone: 'friendly_warm',
            pacing: 'moderate',
            languageStyle: 'hinglish',
            dialogueStructure: 'GreetViewer -> AskStatus -> WaitForReply',
            topicProgression: Object.freeze(['greeting', 'chatter_introduction']),
            expectedOutcome: Object.freeze({
                desiredViewerFeeling: 'welcomed and noticed',
                desiredCommunityEffect: 'reinforce welcoming community atmosphere',
                measurableSuccessCriteria: 'viewer types a reply or greeting emote in chat',
            }),
            interruptPolicy: 'SoftInterrupt',
        };
    }
}

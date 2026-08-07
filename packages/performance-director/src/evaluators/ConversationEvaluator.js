export class ConversationEvaluator {
    name = 'ConversationEvaluator';
    priority = 10; // Lowest priority catch-all
    matches(_context) {
        return true; // Always matches
    }
    evaluate(context, timestamp = Date.now()) {
        return {
            intentType: 'Conversation',
            intensity: context.characterState.emotion.currentIntensity,
            targetViewerId: context.activeViewer?.viewerId,
            reason: 'General stream conversation fallback.',
            confidence: 0.5,
            sourceEvaluator: this.name,
            generatedAt: timestamp,
            duration: 5000, // 5s standard conversation acting window
            interruptible: true,
        };
    }
}

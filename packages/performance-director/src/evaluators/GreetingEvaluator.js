import { CONSTRAINTS } from '../constraints.js';
export class GreetingEvaluator {
    name = 'GreetingEvaluator';
    priority = 60;
    matches(context) {
        // Matches if a viewer chats and we have not greeted too many times recently
        return (context.activeViewer !== undefined &&
            CONSTRAINTS.PREVENT_REPETITIVE_INTENT('Greeting', 3)(context));
    }
    evaluate(context, timestamp = Date.now()) {
        return {
            intentType: 'Greeting',
            intensity: context.characterState.emotion.currentIntensity,
            targetViewerId: context.activeViewer?.viewerId,
            reason: 'Welcoming viewer to the stream chat.',
            confidence: 0.9,
            sourceEvaluator: this.name,
            generatedAt: timestamp,
            duration: 2500, // 2.5s expected acting lifetime
            interruptible: true,
        };
    }
}

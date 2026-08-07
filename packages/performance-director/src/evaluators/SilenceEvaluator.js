import { CONSTRAINTS } from '../constraints.js';
export class SilenceEvaluator {
    name = 'SilenceEvaluator';
    priority = 50;
    matches(context) {
        // Matches if we have been silent for more than 10 seconds (10000ms)
        return context.idleDurationMs > 10000 && CONSTRAINTS.PREVENT_REPETITIVE_INTENT('Silence Breaker', 2)(context);
    }
    evaluate(context, timestamp = Date.now()) {
        return {
            intentType: 'Silence Breaker',
            intensity: context.characterState.emotion.currentIntensity,
            reason: 'Breaking dead air to maintain stream pacing and momentum.',
            confidence: 0.8,
            sourceEvaluator: this.name,
            generatedAt: timestamp,
            duration: 4000, // 4s expected duration
            interruptible: true,
        };
    }
}

import { CONSTRAINTS } from '../constraints.js';
export class FarewellEvaluator {
    name = 'FarewellEvaluator';
    priority = 100;
    matches(context) {
        // Matches if stream context format is serious or duration indicates wrapping up
        return (context.characterState.streamContext.format === 'serious' &&
            CONSTRAINTS.CANNOT_FAREWELL_ACTIVE(context) &&
            CONSTRAINTS.PREVENT_REPETITIVE_INTENT('Farewell', 1)(context));
    }
    evaluate(context, timestamp = Date.now()) {
        return {
            intentType: 'Farewell',
            intensity: 'LOW',
            reason: 'Concluding the stream and saying goodbye to the community.',
            confidence: 0.98,
            sourceEvaluator: this.name,
            generatedAt: timestamp,
            duration: 8000, // 8s acting duration
            interruptible: false,
        };
    }
}

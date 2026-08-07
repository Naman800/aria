import { AnimationSequence, AnimationPriority, EmotionState } from '@aria/contracts';
import { createLogger } from '@aria/logger';

const logger = createLogger().child({ scope: 'EmotionMapper' });

export class EmotionMapper {
    public mapEmotionToSequence(emotion: EmotionState): AnimationSequence | null {
        switch (emotion.currentEmotion) {
            case 'amusement':
            case 'excitement':
                return {
                    id: 'emotion_happy',
                    priority: AnimationPriority.EMOTION,
                    interruptible: true,
                    intents: [
                        { action: 'Smile', intensity: 0.8, durationMs: 2000 },
                        { action: 'HeadTilt', intensity: 0.5, durationMs: 1000 }
                    ]
                };
            case 'frustration':
                return {
                    id: 'emotion_angry',
                    priority: AnimationPriority.EMOTION,
                    interruptible: true,
                    intents: [
                        { action: 'LeanForward', intensity: 0.8, durationMs: 1500 },
                        { action: 'Frown', intensity: 1.0, durationMs: 2000 },
                        { action: 'Squint', intensity: 0.6, durationMs: 2000 }
                    ]
                };
            case 'surprise':
            case 'nervousness':
                return {
                    id: 'emotion_sad',
                    priority: AnimationPriority.EMOTION,
                    interruptible: true,
                    intents: [
                        { action: 'LookDown', intensity: 0.7, durationMs: 2000 },
                        { action: 'Frown', intensity: 0.6, durationMs: 2000 },
                        { action: 'ShoulderSlump', intensity: 0.8, durationMs: 2000 }
                    ]
                };
            default:
                logger.debug(`No specific animation mapping for emotion: ${emotion.currentEmotion}`);
                return null;
        }
    }
}

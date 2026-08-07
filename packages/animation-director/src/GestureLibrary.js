import { AnimationPriority } from '@aria/contracts';
import { createLogger } from '@aria/logger';
const logger = createLogger().child({ scope: 'GestureLibrary' });
export class GestureLibrary {
    static getWave() {
        return {
            id: 'gesture_wave',
            priority: AnimationPriority.GESTURE,
            interruptible: true,
            cooldownMs: 10000,
            intents: [
                { action: 'Wave', intensity: 1.0, durationMs: 2000 },
                { action: 'Smile', intensity: 0.8, durationMs: 2000 }
            ]
        };
    }
    static getShrug() {
        return {
            id: 'gesture_shrug',
            priority: AnimationPriority.GESTURE,
            interruptible: true,
            cooldownMs: 5000,
            intents: [
                { action: 'Shrug', intensity: 1.0, durationMs: 1500 },
                { action: 'LookAway', intensity: 0.5, durationMs: 1500 }
            ]
        };
    }
    static getCelebrate() {
        return {
            id: 'emotion_celebrate',
            priority: AnimationPriority.EMOTION,
            interruptible: false,
            cooldownMs: 30000,
            intents: [
                { action: 'Celebrate', intensity: 1.0, durationMs: 3000 },
                { action: 'Smile', intensity: 1.0, durationMs: 3000 },
                { action: 'RapidBounce', intensity: 1.0, durationMs: 3000 }
            ]
        };
    }
    static getNod() {
        return {
            id: 'gesture_nod',
            priority: AnimationPriority.BACKGROUND,
            interruptible: true,
            cooldownMs: 2000,
            intents: [
                { action: 'Nod', intensity: 0.5, durationMs: 800 }
            ]
        };
    }
}

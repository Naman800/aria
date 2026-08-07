import { AnimationPriority } from '@aria/contracts';
import { createLogger } from '@aria/logger';
const logger = createLogger().child({ scope: 'IdleController' });
export class IdleController {
    scheduler;
    isRunning = false;
    lastBlink = Date.now();
    lastWeightShift = Date.now();
    constructor(scheduler) {
        this.scheduler = scheduler;
    }
    start() {
        if (this.isRunning)
            return;
        this.isRunning = true;
        logger.info('IdleController started');
    }
    stop() {
        this.isRunning = false;
        logger.info('IdleController stopped');
    }
    tick(now) {
        if (!this.isRunning)
            return;
        // Blinking logic (every 2-6s)
        if (now - this.lastBlink > 4000 + (Math.random() * 4000 - 2000)) {
            this.lastBlink = now;
            this.scheduler.schedule({
                id: 'idle_blink',
                priority: AnimationPriority.IDLE,
                interruptible: true,
                intents: [{ action: 'Blink', intensity: 1.0, durationMs: 150 }]
            });
        }
        // Weight Shift logic (every 10-15s)
        if (now - this.lastWeightShift > 12500 + (Math.random() * 5000 - 2500)) {
            this.lastWeightShift = now;
            this.scheduler.schedule({
                id: 'idle_weight_shift',
                priority: AnimationPriority.IDLE,
                interruptible: true,
                intents: [{ action: 'WeightShift', intensity: 0.5, durationMs: 2000 }]
            });
        }
    }
}

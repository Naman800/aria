import { AnimationSequence, AnimationPriority } from '@aria/contracts';
import { createLogger } from '@aria/logger';
import { AnimationScheduler } from './AnimationScheduler';

const logger = createLogger().child({ scope: 'IdleController' });

export class IdleController {
    private scheduler: AnimationScheduler;
    private isRunning: boolean = false;
    private lastBlink: number = Date.now();
    private lastWeightShift: number = Date.now();

    constructor(scheduler: AnimationScheduler) {
        this.scheduler = scheduler;
    }

    public start(): void {
        if (this.isRunning) return;
        this.isRunning = true;
        logger.info('IdleController started');
    }

    public stop(): void {
        this.isRunning = false;
        logger.info('IdleController stopped');
    }

    public tick(now: number): void {
        if (!this.isRunning) return;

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

import { AnimationSequence, AnimationPriority } from '@aria/contracts';
import { createLogger } from '@aria/logger';

const logger = createLogger().child({ scope: 'AnimationScheduler' });

export class AnimationScheduler {
    private queue: AnimationSequence[] = [];
    private currentSequence: AnimationSequence | null = null;
    private lastPlayed: Map<string, number> = new Map();

    public schedule(sequence: AnimationSequence): void {
        const now = Date.now();
        if (sequence.cooldownMs && this.lastPlayed.has(sequence.id)) {
            const last = this.lastPlayed.get(sequence.id)!;
            if (now - last < sequence.cooldownMs) {
                logger.debug(`Sequence ${sequence.id} is on cooldown. Ignoring.`);
                return;
            }
        }

        if (this.currentSequence && !this.currentSequence.interruptible && sequence.priority <= this.currentSequence.priority) {
            logger.debug(`Cannot interrupt ${this.currentSequence.id} with ${sequence.id} (lower or equal priority).`);
            return;
        }

        if (this.currentSequence && sequence.priority > this.currentSequence.priority) {
            logger.debug(`Interrupting ${this.currentSequence.id} for higher priority ${sequence.id}.`);
            this.currentSequence = null; 
        }

        this.queue.push(sequence);
        this.queue.sort((a, b) => b.priority - a.priority);
    }

    public tick(): AnimationSequence | null {
        if (!this.currentSequence && this.queue.length > 0) {
            this.currentSequence = this.queue.shift()!;
            this.lastPlayed.set(this.currentSequence.id, Date.now());
            logger.debug(`Playing sequence: ${this.currentSequence.id}`);
        }
        return this.currentSequence;
    }

    public completeCurrent(): void {
        this.currentSequence = null;
    }

    public clear(): void {
        this.queue = [];
        this.currentSequence = null;
    }

    public hasPending(): boolean {
        return this.queue.length > 0 || this.currentSequence !== null;
    }
}

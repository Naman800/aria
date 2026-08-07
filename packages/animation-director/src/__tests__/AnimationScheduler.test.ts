import { describe, it, expect } from 'vitest';
import { AnimationScheduler } from '../AnimationScheduler';
import { AnimationPriority } from '@aria/contracts';

describe('AnimationScheduler', () => {
    it('should schedule and tick sequence', () => {
        const scheduler = new AnimationScheduler();
        scheduler.schedule({
            id: 'test1',
            priority: AnimationPriority.GESTURE,
            interruptible: true,
            intents: []
        });

        const seq = scheduler.tick();
        expect(seq).not.toBeNull();
        expect(seq?.id).toBe('test1');
    });

    it('should interrupt lower priority sequence', () => {
        const scheduler = new AnimationScheduler();
        scheduler.schedule({
            id: 'test1',
            priority: AnimationPriority.GESTURE,
            interruptible: true,
            intents: []
        });

        // Starts playing test1
        scheduler.tick();

        scheduler.schedule({
            id: 'test2',
            priority: AnimationPriority.EMOTION,
            interruptible: true,
            intents: []
        });

        const seq = scheduler.tick();
        expect(seq).not.toBeNull();
        expect(seq?.id).toBe('test2');
    });

    it('should not interrupt higher priority sequence', () => {
        const scheduler = new AnimationScheduler();
        scheduler.schedule({
            id: 'test1',
            priority: AnimationPriority.EMOTION,
            interruptible: true,
            intents: []
        });

        // Starts playing test1
        scheduler.tick();

        scheduler.schedule({
            id: 'test2',
            priority: AnimationPriority.GESTURE,
            interruptible: true,
            intents: []
        });

        const seq = scheduler.tick();
        expect(seq?.id).toBe('test1');
    });
});

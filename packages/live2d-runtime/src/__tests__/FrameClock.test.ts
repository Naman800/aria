import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FrameClock } from '../clock/FrameClock';

describe('FrameClock', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    it('should calculate deltaTime correctly', () => {
        const clock = new FrameClock();
        clock.start();
        
        vi.advanceTimersByTime(16.6);
        const state = clock.tick();
        
        expect(state.deltaTime).toBeGreaterThan(0);
        expect(state.frameNumber).toBe(1);
    });

    it('should pause and resume correctly', () => {
        const clock = new FrameClock();
        clock.start();
        
        clock.pause();
        vi.advanceTimersByTime(100);
        
        const state = clock.tick();
        expect(state.deltaTime).toBe(0);
        
        clock.resume();
        vi.advanceTimersByTime(16);
        
        const state2 = clock.tick();
        expect(state2.deltaTime).toBeGreaterThan(0);
    });
});

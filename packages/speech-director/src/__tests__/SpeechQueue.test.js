/**
 * SpeechQueue.test.ts
 */
import { describe, it, expect } from 'vitest';
import { SpeechQueue } from '../queue/SpeechQueue.js';
import { SpeechPriority } from '@aria/contracts';
const mockProfile = {
    emotion: 'Neutral', speed: 1, pitch: 1, volume: 1, pauseLength: 1
};
describe('SpeechQueue', () => {
    it('should maintain priority order', () => {
        const queue = new SpeechQueue();
        queue.enqueue({ id: '1', text: 'bg', priority: SpeechPriority.BACKGROUND, emotionProfile: mockProfile });
        queue.enqueue({ id: '2', text: 'sys', priority: SpeechPriority.SYSTEM, emotionProfile: mockProfile });
        queue.enqueue({ id: '3', text: 'conv', priority: SpeechPriority.CONVERSATION, emotionProfile: mockProfile });
        expect(queue.getNext()?.id).toBe('2'); // SYSTEM
        expect(queue.getNext()?.id).toBe('3'); // CONVERSATION
        expect(queue.getNext()?.id).toBe('1'); // BACKGROUND
        expect(queue.getNext()).toBeNull();
    });
    it('should interrupt lower priorities', () => {
        const queue = new SpeechQueue();
        queue.enqueue({ id: '1', text: 'bg', priority: SpeechPriority.BACKGROUND, emotionProfile: mockProfile });
        queue.enqueue({ id: '2', text: 'conv1', priority: SpeechPriority.CONVERSATION, emotionProfile: mockProfile });
        queue.enqueue({ id: '3', text: 'conv2', priority: SpeechPriority.CONVERSATION, emotionProfile: mockProfile });
        expect(queue.getMetrics().currentLength).toBe(3);
        // MODERATOR interrupt drops CONVERSATION and BACKGROUND
        queue.interrupt(SpeechPriority.MODERATOR);
        expect(queue.getMetrics().currentLength).toBe(0);
        expect(queue.getNext()).toBeNull();
    });
    it('should retain equal or higher priorities during interrupt', () => {
        const queue = new SpeechQueue();
        queue.enqueue({ id: '1', text: 'sys', priority: SpeechPriority.SYSTEM, emotionProfile: mockProfile });
        queue.enqueue({ id: '2', text: 'mod', priority: SpeechPriority.MODERATOR, emotionProfile: mockProfile });
        queue.enqueue({ id: '3', text: 'conv', priority: SpeechPriority.CONVERSATION, emotionProfile: mockProfile });
        // CREATOR interrupt
        queue.interrupt(SpeechPriority.CREATOR);
        // Should keep SYSTEM (higher) but drop MODERATOR and CONVERSATION
        expect(queue.getMetrics().currentLength).toBe(1);
        expect(queue.getNext()?.id).toBe('1');
    });
    it('should cancel a specific request', () => {
        const queue = new SpeechQueue();
        queue.enqueue({ id: '1', text: 'conv1', priority: SpeechPriority.CONVERSATION, emotionProfile: mockProfile });
        queue.enqueue({ id: '2', text: 'conv2', priority: SpeechPriority.CONVERSATION, emotionProfile: mockProfile });
        queue.cancel('1');
        expect(queue.getNext()?.id).toBe('2');
    });
});

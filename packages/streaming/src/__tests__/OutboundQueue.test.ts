import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { OutboundQueue } from '../pipelines/OutboundQueue';
import { MockProvider } from '../providers/mock/MockProvider';

describe('OutboundQueue', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should process messages up to rate limit', async () => {
        const provider = new MockProvider();
        provider.connect = vi.fn().mockResolvedValue(undefined);
        provider.sendMessage = vi.fn().mockResolvedValue(true);

        const queue = new OutboundQueue(provider, {
            maxMessagesPerWindow: 2,
            windowMs: 1000
        });

        // Add 3 messages
        queue.enqueue('channel', { content: '1' });
        queue.enqueue('channel', { content: '2' });
        queue.enqueue('channel', { content: '3' });

        // Let the microtasks process
        await vi.advanceTimersByTimeAsync(10);

        expect(provider.sendMessage).toHaveBeenCalledTimes(2);

        // Advance time past the window
        vi.advanceTimersByTime(1100);
        
        await vi.advanceTimersByTimeAsync(10);
        
        expect(provider.sendMessage).toHaveBeenCalledTimes(3);

        queue.stop();
    });
});

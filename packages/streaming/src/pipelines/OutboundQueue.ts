import { IStreamingProvider, OutboundMessage } from '../providers/base/IStreamingProvider';
import { createLogger } from '@aria/logger';

export interface RateLimitConfig {
    maxMessagesPerWindow: number;
    windowMs: number;
}

export class OutboundQueue {
    private readonly queue: Array<{ channel: string; payload: OutboundMessage }> = [];
    private readonly messageTimestamps: number[] = [];
    private isProcessing = false;
    private timer: NodeJS.Timeout | null = null;
    private readonly logger = createLogger().child({ scope: 'OutboundQueue' });

    constructor(
        private readonly provider: IStreamingProvider,
        private readonly config: RateLimitConfig
    ) {}

    public enqueue(channel: string, payload: OutboundMessage): void {
        this.queue.push({ channel, payload });
        if (!this.isProcessing) {
            this.processQueue();
        }
    }

    public stop(): void {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
        this.isProcessing = false;
    }

    private async processQueue(): Promise<void> {
        if (this.queue.length === 0) {
            this.isProcessing = false;
            return;
        }

        this.isProcessing = true;
        this.cleanOldTimestamps();

        if (this.messageTimestamps.length >= this.config.maxMessagesPerWindow) {
            // Rate limit hit. Wait until the oldest message falls out of the window.
            const oldest = this.messageTimestamps[0]!;
            const waitTime = this.config.windowMs - (Date.now() - oldest);
            this.logger.warn(`Rate limit reached, queuing for ${waitTime}ms`);
            
            this.timer = setTimeout(() => {
                this.processQueue();
            }, waitTime + 10);
            return;
        }

        // We can send a message
        const msg = this.queue.shift()!;
        try {
            const success = await this.provider.sendMessage(msg.channel, msg.payload);
            if (success) {
                this.messageTimestamps.push(Date.now());
            } else {
                this.logger.error('Provider failed to send message');
                // Re-enqueue or drop based on policy. Let's drop for now.
            }
        } catch (err) {
            this.logger.error('Error sending outbound message', undefined, err instanceof Error ? err : new Error(String(err)));
        }

        // Process next immediately
        this.processQueue();
    }

    private cleanOldTimestamps(): void {
        const now = Date.now();
        const cutoff = now - this.config.windowMs;
        while (this.messageTimestamps.length > 0 && this.messageTimestamps[0]! <= cutoff) {
            this.messageTimestamps.shift();
        }
    }
}

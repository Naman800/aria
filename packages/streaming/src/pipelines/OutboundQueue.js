import { createLogger } from '@aria/logger';
export class OutboundQueue {
    provider;
    config;
    queue = [];
    messageTimestamps = [];
    isProcessing = false;
    timer = null;
    logger = createLogger().child({ scope: 'OutboundQueue' });
    constructor(provider, config) {
        this.provider = provider;
        this.config = config;
    }
    enqueue(channel, payload) {
        this.queue.push({ channel, payload });
        if (!this.isProcessing) {
            this.processQueue();
        }
    }
    stop() {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
        this.isProcessing = false;
    }
    async processQueue() {
        if (this.queue.length === 0) {
            this.isProcessing = false;
            return;
        }
        this.isProcessing = true;
        this.cleanOldTimestamps();
        if (this.messageTimestamps.length >= this.config.maxMessagesPerWindow) {
            // Rate limit hit. Wait until the oldest message falls out of the window.
            const oldest = this.messageTimestamps[0];
            const waitTime = this.config.windowMs - (Date.now() - oldest);
            this.logger.warn(`Rate limit reached, queuing for ${waitTime}ms`);
            this.timer = setTimeout(() => {
                this.processQueue();
            }, waitTime + 10);
            return;
        }
        // We can send a message
        const msg = this.queue.shift();
        try {
            const success = await this.provider.sendMessage(msg.channel, msg.payload);
            if (success) {
                this.messageTimestamps.push(Date.now());
            }
            else {
                this.logger.error('Provider failed to send message');
                // Re-enqueue or drop based on policy. Let's drop for now.
            }
        }
        catch (err) {
            this.logger.error('Error sending outbound message', undefined, err instanceof Error ? err : new Error(String(err)));
        }
        // Process next immediately
        this.processQueue();
    }
    cleanOldTimestamps() {
        const now = Date.now();
        const cutoff = now - this.config.windowMs;
        while (this.messageTimestamps.length > 0 && this.messageTimestamps[0] <= cutoff) {
            this.messageTimestamps.shift();
        }
    }
}

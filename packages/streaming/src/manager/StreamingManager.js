import { StreamingSession } from '../session/StreamingSession';
import { OutboundQueue } from '../pipelines/OutboundQueue';
import { createLogger } from '@aria/logger';
export class StreamingManager {
    credentials;
    eventBus;
    sessions = new Map();
    outboundQueues = new Map();
    logger = createLogger().child({ scope: 'StreamingManager' });
    constructor(credentials, eventBus) {
        this.credentials = credentials;
        this.eventBus = eventBus;
    }
    async registerProvider(sessionId, provider, replayBufferSize = 1000) {
        if (this.sessions.has(sessionId)) {
            throw new Error(`Session ${sessionId} already exists`);
        }
        const session = new StreamingSession(sessionId, provider, this.credentials, this.eventBus, replayBufferSize);
        this.sessions.set(sessionId, session);
        // Setup outbound queue for the platform if it doesn't exist
        if (!this.outboundQueues.has(provider.platform)) {
            const queue = new OutboundQueue(provider, {
                maxMessagesPerWindow: 20,
                windowMs: 30000
            });
            this.outboundQueues.set(provider.platform, queue);
        }
        this.logger.info(`Registered provider ${provider.platform} under session ${sessionId}`);
    }
    async startSession(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session) {
            throw new Error(`Session ${sessionId} not found`);
        }
        await session.connect();
    }
    async startAll() {
        for (const session of this.sessions.values()) {
            await session.connect();
        }
    }
    async stopSession(sessionId) {
        const session = this.sessions.get(sessionId);
        if (session) {
            await session.disconnect();
        }
    }
    async stopAll() {
        for (const session of this.sessions.values()) {
            await session.disconnect();
        }
        for (const queue of this.outboundQueues.values()) {
            queue.stop();
        }
    }
    enqueueOutboundMessage(platform, channel, message) {
        const queue = this.outboundQueues.get(platform);
        if (!queue) {
            this.logger.warn(`No active outbound queue for platform ${platform}`);
            return;
        }
        queue.enqueue(channel, message);
    }
    getSession(sessionId) {
        return this.sessions.get(sessionId);
    }
}

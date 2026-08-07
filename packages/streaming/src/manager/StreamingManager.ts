import { IStreamingProvider, OutboundMessage } from '../providers/base/IStreamingProvider';
import { ICredentialProvider } from '../authentication/ICredentialProvider';
import { StreamingSession } from '../session/StreamingSession';
import { OutboundQueue } from '../pipelines/OutboundQueue';
import { EventBus } from '@aria/events';
import { createLogger, ILogger } from '@aria/logger';
import { StreamingPlatform } from '@aria/contracts';

export class StreamingManager {
    private readonly sessions = new Map<string, StreamingSession>();
    private readonly outboundQueues = new Map<StreamingPlatform, OutboundQueue>();
    private readonly logger = createLogger().child({ scope: 'StreamingManager' });

    constructor(
        private readonly credentials: ICredentialProvider,
        private readonly eventBus: EventBus
    ) {}

    public async registerProvider(
        sessionId: string,
        provider: IStreamingProvider,
        replayBufferSize: number = 1000
    ): Promise<void> {
        if (this.sessions.has(sessionId)) {
            throw new Error(`Session ${sessionId} already exists`);
        }

        const session = new StreamingSession(
            sessionId,
            provider,
            this.credentials,
            this.eventBus,
            replayBufferSize
        );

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

    public async startSession(sessionId: string): Promise<void> {
        const session = this.sessions.get(sessionId);
        if (!session) {
            throw new Error(`Session ${sessionId} not found`);
        }
        await session.connect();
    }

    public async startAll(): Promise<void> {
        for (const session of this.sessions.values()) {
            await session.connect();
        }
    }

    public async stopSession(sessionId: string): Promise<void> {
        const session = this.sessions.get(sessionId);
        if (session) {
            await session.disconnect();
        }
    }

    public async stopAll(): Promise<void> {
        for (const session of this.sessions.values()) {
            await session.disconnect();
        }
        for (const queue of this.outboundQueues.values()) {
            queue.stop();
        }
    }

    public enqueueOutboundMessage(platform: StreamingPlatform, channel: string, message: OutboundMessage): void {
        const queue = this.outboundQueues.get(platform);
        if (!queue) {
            this.logger.warn(`No active outbound queue for platform ${platform}`);
            return;
        }
        queue.enqueue(channel, message);
    }
    
    public getSession(sessionId: string): StreamingSession | undefined {
        return this.sessions.get(sessionId);
    }
}

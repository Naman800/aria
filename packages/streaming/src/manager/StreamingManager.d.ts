import { IStreamingProvider, OutboundMessage } from '../providers/base/IStreamingProvider';
import { ICredentialProvider } from '../authentication/ICredentialProvider';
import { StreamingSession } from '../session/StreamingSession';
import { EventBus } from '@aria/events';
import { StreamingPlatform } from '@aria/contracts';
export declare class StreamingManager {
    private readonly credentials;
    private readonly eventBus;
    private readonly sessions;
    private readonly outboundQueues;
    private readonly logger;
    constructor(credentials: ICredentialProvider, eventBus: EventBus);
    registerProvider(sessionId: string, provider: IStreamingProvider, replayBufferSize?: number): Promise<void>;
    startSession(sessionId: string): Promise<void>;
    startAll(): Promise<void>;
    stopSession(sessionId: string): Promise<void>;
    stopAll(): Promise<void>;
    enqueueOutboundMessage(platform: StreamingPlatform, channel: string, message: OutboundMessage): void;
    getSession(sessionId: string): StreamingSession | undefined;
}

import { ProviderHealth } from '@aria/contracts';
import { IStreamingProvider } from '../providers/base/IStreamingProvider';
import { ICredentialProvider } from '../authentication/ICredentialProvider';
import { ReplayBuffer } from './ReplayBuffer';
import { EventBus } from '@aria/events';
export declare class StreamingSession {
    readonly sessionId: string;
    readonly provider: IStreamingProvider;
    private readonly credentials;
    private readonly eventBus;
    private readonly replayBuffer;
    private readonly logger;
    private health;
    private reconnectTimer;
    private reconnectAttempts;
    private isManuallyDisconnected;
    constructor(sessionId: string, provider: IStreamingProvider, credentials: ICredentialProvider, eventBus: EventBus, replayBufferSize?: number);
    connect(): Promise<void>;
    disconnect(): Promise<void>;
    getHealth(): ProviderHealth | null;
    getReplayBuffer(): ReplayBuffer;
    private attemptConnection;
    private scheduleReconnect;
    private handleProviderEvent;
    private handleProviderHealthChange;
}

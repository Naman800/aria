import { ProviderHealth, StreamEvent } from '@aria/contracts';
import { IStreamingProvider } from '../providers/base/IStreamingProvider';
import { ICredentialProvider } from '../authentication/ICredentialProvider';
import { ReplayBuffer } from './ReplayBuffer';
import { createLogger, ILogger } from '@aria/logger';
import { EventBus } from '@aria/events';
import * as crypto from 'crypto';

export class StreamingSession {
    public readonly sessionId: string;
    public readonly provider: IStreamingProvider;
    private readonly credentials: ICredentialProvider;
    private readonly eventBus: EventBus;
    private readonly replayBuffer: ReplayBuffer;
    private readonly logger: ILogger;
    
    private health: ProviderHealth | null = null;
    private reconnectTimer: NodeJS.Timeout | null = null;
    private reconnectAttempts = 0;
    private isManuallyDisconnected = false;

    constructor(
        sessionId: string,
        provider: IStreamingProvider,
        credentials: ICredentialProvider,
        eventBus: EventBus,
        replayBufferSize: number = 1000
    ) {
        this.sessionId = sessionId;
        this.provider = provider;
        this.credentials = credentials;
        this.eventBus = eventBus;
        this.replayBuffer = new ReplayBuffer(replayBufferSize);
        this.logger = createLogger().child({ scope: `StreamingSession:${sessionId}` });

        this.provider.onEvent(this.handleProviderEvent.bind(this));
        this.provider.onHealthChange(this.handleProviderHealthChange.bind(this));
    }

    public async connect(): Promise<void> {
        this.isManuallyDisconnected = false;
        this.reconnectAttempts = 0;
        await this.attemptConnection();
    }

    public async disconnect(): Promise<void> {
        this.isManuallyDisconnected = true;
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        await this.provider.disconnect();
    }

    public getHealth(): ProviderHealth | null {
        return this.health;
    }

    public getReplayBuffer(): ReplayBuffer {
        return this.replayBuffer;
    }

    private async attemptConnection(): Promise<void> {
        if (this.isManuallyDisconnected) return;

        try {
            this.logger.info(`Attempting to connect ${this.provider.platform}...`);
            await this.provider.connect(this.credentials);
            this.reconnectAttempts = 0; // reset on success
            this.logger.info(`Connected ${this.provider.platform}`);
        } catch (error) {
            this.logger.error(`Connection failed for ${this.provider.platform}`, undefined, error instanceof Error ? error : new Error(String(error)));
            this.scheduleReconnect();
        }
    }

    private scheduleReconnect(): void {
        if (this.isManuallyDisconnected) return;
        
        this.reconnectAttempts++;
        // Exponential backoff up to 60 seconds
        const delayMs = Math.min(1000 * Math.pow(2, this.reconnectAttempts - 1), 60000);
        
        this.logger.warn(`Scheduling reconnect in ${delayMs}ms (Attempt ${this.reconnectAttempts})`);
        this.reconnectTimer = setTimeout(() => {
            this.attemptConnection();
        }, delayMs);
    }

    private handleProviderEvent(event: StreamEvent): void {
        // Tag the event with session id before dispatch
        event.metadata.sessionId = this.sessionId;
        
        this.replayBuffer.push(event);
        
        // Broadcast to system
        this.eventBus.emitSync({
            type: 'stream:integration_event',
            payload: event,
            meta: {
                id: crypto.randomUUID(),
                timestamp: Date.now(),
                source: `StreamingSession:${this.sessionId}`
            }
        });
    }

    private handleProviderHealthChange(health: ProviderHealth): void {
        this.health = health;
        
        if (health.connectionState === 'FAILED' || health.connectionState === 'DISCONNECTED') {
            if (!this.isManuallyDisconnected && !this.reconnectTimer) {
                this.scheduleReconnect();
            }
        }
    }
}

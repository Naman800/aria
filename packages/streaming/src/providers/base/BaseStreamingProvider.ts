import {
    StreamingPlatform,
    PlatformCapabilities,
    ProviderHealth,
    StreamEvent
} from '@aria/contracts';
import { IStreamingProvider, OutboundMessage } from './IStreamingProvider';
import { ICredentialProvider } from '../../authentication/ICredentialProvider';

export abstract class BaseStreamingProvider implements IStreamingProvider {
    public abstract readonly platform: StreamingPlatform;
    public abstract readonly capabilities: PlatformCapabilities;
    
    protected health: ProviderHealth = {
        connectionState: 'DISCONNECTED',
        latencyMs: 0,
        heartbeatAge: 0,
        reconnectAttempts: 0,
        apiErrorCount: 0,
        lastSuccessfulHeartbeat: 0,
        uptime: 0,
        healthScore: 100
    };

    private eventHandlers: Array<(event: StreamEvent) => void> = [];
    private healthHandlers: Array<(health: ProviderHealth) => void> = [];

    public abstract connect(credentials: ICredentialProvider): Promise<void>;
    public abstract disconnect(): Promise<void>;
    public abstract sendMessage(channel: string, payload: OutboundMessage): Promise<boolean>;

    public onEvent(handler: (event: StreamEvent) => void): void {
        this.eventHandlers.push(handler);
    }

    public onHealthChange(handler: (health: ProviderHealth) => void): void {
        this.healthHandlers.push(handler);
    }

    protected emitEvent(event: StreamEvent): void {
        for (const handler of this.eventHandlers) {
            handler(event);
        }
    }

    protected updateHealth(partialHealth: Partial<ProviderHealth>): void {
        this.health = { ...this.health, ...partialHealth };
        
        // Calculate health score (basic implementation)
        let score = 100;
        if (this.health.connectionState !== 'CONNECTED') score -= 50;
        if (this.health.apiErrorCount > 0) score -= (this.health.apiErrorCount * 5);
        if (this.health.latencyMs > 500) score -= 10;
        if (this.health.latencyMs > 2000) score -= 20;
        
        this.health.healthScore = Math.max(0, Math.min(100, score));

        for (const handler of this.healthHandlers) {
            handler(this.health);
        }
    }
}

import { StreamingPlatform, PlatformCapabilities, ProviderHealth, StreamEvent } from '@aria/contracts';
import { IStreamingProvider, OutboundMessage } from './IStreamingProvider';
import { ICredentialProvider } from '../../authentication/ICredentialProvider';
export declare abstract class BaseStreamingProvider implements IStreamingProvider {
    abstract readonly platform: StreamingPlatform;
    abstract readonly capabilities: PlatformCapabilities;
    protected health: ProviderHealth;
    private eventHandlers;
    private healthHandlers;
    abstract connect(credentials: ICredentialProvider): Promise<void>;
    abstract disconnect(): Promise<void>;
    abstract sendMessage(channel: string, payload: OutboundMessage): Promise<boolean>;
    onEvent(handler: (event: StreamEvent) => void): void;
    onHealthChange(handler: (health: ProviderHealth) => void): void;
    protected emitEvent(event: StreamEvent): void;
    protected updateHealth(partialHealth: Partial<ProviderHealth>): void;
}

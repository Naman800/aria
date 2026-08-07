import {
    StreamingPlatform,
    PlatformCapabilities,
    ProviderHealth,
    StreamEvent
} from '@aria/contracts';
import { ICredentialProvider } from '../../authentication/ICredentialProvider';

export interface OutboundMessage {
    content: string;
    // We can add reply-to IDs, etc. later
}

export interface IStreamingProvider {
    readonly platform: StreamingPlatform;
    readonly capabilities: PlatformCapabilities;
    
    connect(credentials: ICredentialProvider): Promise<void>;
    disconnect(): Promise<void>;
    
    sendMessage(channel: string, payload: OutboundMessage): Promise<boolean>;
    
    onEvent(handler: (event: StreamEvent) => void): void;
    onHealthChange(handler: (health: ProviderHealth) => void): void;
}

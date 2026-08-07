import { BaseStreamingProvider } from '../base/BaseStreamingProvider';
import { OutboundMessage } from '../base/IStreamingProvider';
import { ICredentialProvider } from '../../authentication/ICredentialProvider';
import { StreamingPlatform, PlatformCapabilities } from '@aria/contracts';
export declare class OBSProvider extends BaseStreamingProvider {
    readonly platform: StreamingPlatform;
    readonly capabilities: PlatformCapabilities;
    private isConnected;
    connect(credentials: ICredentialProvider): Promise<void>;
    disconnect(): Promise<void>;
    sendMessage(channel: string, payload: OutboundMessage): Promise<boolean>;
}

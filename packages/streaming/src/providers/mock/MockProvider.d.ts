import { BaseStreamingProvider } from '../base/BaseStreamingProvider';
import { OutboundMessage } from '../base/IStreamingProvider';
import { ICredentialProvider } from '../../authentication/ICredentialProvider';
import { StreamingPlatform, PlatformCapabilities } from '@aria/contracts';
export declare class MockProvider extends BaseStreamingProvider {
    readonly platform: StreamingPlatform;
    readonly capabilities: PlatformCapabilities;
    private timer;
    private isConnected;
    connect(credentials: ICredentialProvider): Promise<void>;
    disconnect(): Promise<void>;
    sendMessage(channel: string, payload: OutboundMessage): Promise<boolean>;
    private generateMockChat;
}

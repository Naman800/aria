import { BaseStreamingProvider } from '../base/BaseStreamingProvider';
import { OutboundMessage } from '../base/IStreamingProvider';
import { ICredentialProvider } from '../../authentication/ICredentialProvider';
import {
    StreamingPlatform,
    PlatformCapabilities
} from '@aria/contracts';

export class OBSProvider extends BaseStreamingProvider {
    public readonly platform: StreamingPlatform = 'OBS';
    public readonly capabilities: PlatformCapabilities = {
        supportsChat: false,
        supportsDonations: false,
        supportsSuperChats: false,
        supportsBits: false,
        supportsGiftMemberships: false,
        supportsRaids: false,
        supportsViewerList: false,
        supportsPolls: false,
        supportsPredictions: false,
        supportsEmotes: false,
        supportsModeration: false,
        supportsSceneControl: true
    };

    private isConnected = false;

    public async connect(credentials: ICredentialProvider): Promise<void> {
        this.updateHealth({ connectionState: 'CONNECTING' });
        
        await new Promise(resolve => setTimeout(resolve, 50));
        
        this.isConnected = true;
        this.updateHealth({
            connectionState: 'CONNECTED',
            lastSuccessfulHeartbeat: Date.now(),
            latencyMs: 5
        });
    }

    public async disconnect(): Promise<void> {
        this.isConnected = false;
        this.updateHealth({ connectionState: 'DISCONNECTED' });
    }

    public async sendMessage(channel: string, payload: OutboundMessage): Promise<boolean> {
        // OBS doesn't send "messages" in the traditional sense through this method,
        // it might change scenes. For now, just return true.
        return true;
    }
}

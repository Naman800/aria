import { BaseStreamingProvider } from '../base/BaseStreamingProvider';
export class OBSProvider extends BaseStreamingProvider {
    platform = 'OBS';
    capabilities = {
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
    isConnected = false;
    async connect(credentials) {
        this.updateHealth({ connectionState: 'CONNECTING' });
        await new Promise(resolve => setTimeout(resolve, 50));
        this.isConnected = true;
        this.updateHealth({
            connectionState: 'CONNECTED',
            lastSuccessfulHeartbeat: Date.now(),
            latencyMs: 5
        });
    }
    async disconnect() {
        this.isConnected = false;
        this.updateHealth({ connectionState: 'DISCONNECTED' });
    }
    async sendMessage(channel, payload) {
        // OBS doesn't send "messages" in the traditional sense through this method,
        // it might change scenes. For now, just return true.
        return true;
    }
}

import { BaseStreamingProvider } from '../base/BaseStreamingProvider';
import { randomUUID } from 'crypto';
export class MockProvider extends BaseStreamingProvider {
    platform = 'MOCK';
    capabilities = {
        supportsChat: true,
        supportsDonations: true,
        supportsSuperChats: true,
        supportsBits: true,
        supportsGiftMemberships: true,
        supportsRaids: true,
        supportsViewerList: false,
        supportsPolls: false,
        supportsPredictions: false,
        supportsEmotes: true,
        supportsModeration: false,
        supportsSceneControl: false
    };
    timer = null;
    isConnected = false;
    async connect(credentials) {
        // Mock connection
        this.updateHealth({ connectionState: 'CONNECTING' });
        await new Promise(resolve => setTimeout(resolve, 100)); // Simulate network
        this.isConnected = true;
        this.updateHealth({
            connectionState: 'CONNECTED',
            lastSuccessfulHeartbeat: Date.now(),
            latencyMs: 15
        });
        // Start generating mock chat
        this.timer = setInterval(() => this.generateMockChat(), 2000);
    }
    async disconnect() {
        this.isConnected = false;
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        this.updateHealth({ connectionState: 'DISCONNECTED' });
    }
    async sendMessage(channel, payload) {
        if (!this.isConnected)
            return false;
        // In mock, sending always succeeds.
        return true;
    }
    generateMockChat() {
        if (!this.isConnected)
            return;
        const metadata = {
            eventId: randomUUID(),
            sessionId: '', // Filled by Session
            platform: this.platform,
            receivedAt: Date.now(),
            sourceTimestamp: Date.now()
        };
        const msg = {
            type: 'MESSAGE',
            metadata,
            messageId: metadata.eventId,
            author: 'MockViewer',
            authorId: '123',
            content: 'Hello from mock!',
            isModerator: false,
            isSubscriber: true
        };
        this.emitEvent(msg);
        this.updateHealth({
            lastSuccessfulHeartbeat: Date.now(),
            latencyMs: Math.random() * 50
        });
    }
}

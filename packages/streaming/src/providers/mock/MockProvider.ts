import { BaseStreamingProvider } from '../base/BaseStreamingProvider';
import { OutboundMessage } from '../base/IStreamingProvider';
import { ICredentialProvider } from '../../authentication/ICredentialProvider';
import {
    StreamingPlatform,
    PlatformCapabilities,
    ViewerMessage,
    StreamEventMetadata
} from '@aria/contracts';
import { randomUUID } from 'crypto';

export class MockProvider extends BaseStreamingProvider {
    public readonly platform: StreamingPlatform = 'MOCK';
    public readonly capabilities: PlatformCapabilities = {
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

    private timer: NodeJS.Timeout | null = null;
    private isConnected = false;

    public async connect(credentials: ICredentialProvider): Promise<void> {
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

    public async disconnect(): Promise<void> {
        this.isConnected = false;
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        this.updateHealth({ connectionState: 'DISCONNECTED' });
    }

    public async sendMessage(channel: string, payload: OutboundMessage): Promise<boolean> {
        if (!this.isConnected) return false;
        // In mock, sending always succeeds.
        return true;
    }

    private generateMockChat(): void {
        if (!this.isConnected) return;

        const metadata: StreamEventMetadata = {
            eventId: randomUUID(),
            sessionId: '', // Filled by Session
            platform: this.platform,
            receivedAt: Date.now(),
            sourceTimestamp: Date.now()
        };

        const msg: ViewerMessage = {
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

export type StreamingPlatform = 'TWITCH' | 'YOUTUBE' | 'KICK' | 'OBS' | 'MOCK';

export interface PlatformCapabilities {
    supportsChat: boolean;
    supportsDonations: boolean;
    supportsSuperChats: boolean;
    supportsBits: boolean;
    supportsGiftMemberships: boolean;
    supportsRaids: boolean;
    supportsViewerList: boolean;
    supportsPolls: boolean;
    supportsPredictions: boolean;
    supportsEmotes: boolean;
    supportsModeration: boolean;
    supportsSceneControl: boolean;
}

export type ConnectionState = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'RECONNECTING' | 'FAILED';

export interface ProviderHealth {
    connectionState: ConnectionState;
    latencyMs: number;
    heartbeatAge: number;
    reconnectAttempts: number;
    apiErrorCount: number;
    lastSuccessfulHeartbeat: number;
    uptime: number;
    healthScore: number;
}

export interface ProviderCredentials {
    accessToken: string;
    refreshToken?: string;
    clientId: string;
    expiresAt: number;
}

export interface StreamEventMetadata {
    eventId: string;
    sessionId: string;
    platform: StreamingPlatform;
    receivedAt: number;
    sourceTimestamp: number;
}

export interface BaseStreamEvent {
    metadata: StreamEventMetadata;
}

export interface ViewerMessage extends BaseStreamEvent {
    type: 'MESSAGE';
    messageId: string;
    author: string;
    authorId: string;
    content: string;
    isModerator: boolean;
    isSubscriber: boolean;
}

export interface DonationEvent extends BaseStreamEvent {
    type: 'DONATION';
    author: string;
    amount: number;
    currency: string;
    message?: string;
}

export interface SubscriptionEvent extends BaseStreamEvent {
    type: 'SUBSCRIPTION';
    author: string;
    tier: string;
    months: number;
}

export interface FollowEvent extends BaseStreamEvent {
    type: 'FOLLOW';
    author: string;
}

export interface RaidEvent extends BaseStreamEvent {
    type: 'RAID';
    raiderName: string;
    viewerCount: number;
}

export interface MembershipEvent extends BaseStreamEvent {
    type: 'MEMBERSHIP';
    author: string;
    action: 'JOIN' | 'UPGRADE' | 'GIFT';
}

export interface PollEvent extends BaseStreamEvent {
    type: 'POLL';
    question: string;
    options: string[];
    status: 'STARTED' | 'COMPLETED';
}

export interface PredictionEvent extends BaseStreamEvent {
    type: 'PREDICTION';
    title: string;
    status: 'STARTED' | 'RESOLVED' | 'CANCELED';
}

export interface ModerationEvent extends BaseStreamEvent {
    type: 'MODERATION';
    action: 'BAN' | 'TIMEOUT' | 'DELETE';
    targetUser: string;
}

export interface OBSSceneEvent extends BaseStreamEvent {
    type: 'OBS_SCENE';
    sceneName: string;
    action: 'SWITCHED' | 'STARTED' | 'STOPPED';
}

export type StreamEvent = 
    | ViewerMessage
    | DonationEvent
    | SubscriptionEvent
    | FollowEvent
    | RaidEvent
    | MembershipEvent
    | PollEvent
    | PredictionEvent
    | ModerationEvent
    | OBSSceneEvent;

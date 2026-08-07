import { ProviderRegistry } from '../provider/ProviderRegistry.js';
import { VoiceSession } from '../session/VoiceSession.js';
import type { ISpeechCache } from '../cache/SpeechCache.js';
export interface VoiceRouterOptions {
    readonly preferredProviderId?: string;
    readonly forceOffline?: boolean;
}
export interface VoiceRouterConfig {
    readonly cache: ISpeechCache;
    readonly defaultOutputFormat?: 'wav' | 'pcm' | 'mp3' | 'opus';
}
export declare class VoiceRouter {
    private readonly registry;
    private readonly cache;
    private readonly defaultOutputFormat;
    private sessionCounter;
    constructor(registry: ProviderRegistry, config: VoiceRouterConfig);
    /**
     * Create a locked voice session for a new stream.
     * Scans providers and selects the best one based on health and availability.
     */
    createSession(streamId: string, language: string, voiceId: string, options?: VoiceRouterOptions): Promise<VoiceSession>;
}

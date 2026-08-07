import { IStreamingProvider, OutboundMessage } from '../providers/base/IStreamingProvider';
export interface RateLimitConfig {
    maxMessagesPerWindow: number;
    windowMs: number;
}
export declare class OutboundQueue {
    private readonly provider;
    private readonly config;
    private readonly queue;
    private readonly messageTimestamps;
    private isProcessing;
    private timer;
    private readonly logger;
    constructor(provider: IStreamingProvider, config: RateLimitConfig);
    enqueue(channel: string, payload: OutboundMessage): void;
    stop(): void;
    private processQueue;
    private cleanOldTimestamps;
}

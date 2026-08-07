import { ReplayBuffer } from './ReplayBuffer';
import { createLogger } from '@aria/logger';
import * as crypto from 'crypto';
export class StreamingSession {
    sessionId;
    provider;
    credentials;
    eventBus;
    replayBuffer;
    logger;
    health = null;
    reconnectTimer = null;
    reconnectAttempts = 0;
    isManuallyDisconnected = false;
    constructor(sessionId, provider, credentials, eventBus, replayBufferSize = 1000) {
        this.sessionId = sessionId;
        this.provider = provider;
        this.credentials = credentials;
        this.eventBus = eventBus;
        this.replayBuffer = new ReplayBuffer(replayBufferSize);
        this.logger = createLogger().child({ scope: `StreamingSession:${sessionId}` });
        this.provider.onEvent(this.handleProviderEvent.bind(this));
        this.provider.onHealthChange(this.handleProviderHealthChange.bind(this));
    }
    async connect() {
        this.isManuallyDisconnected = false;
        this.reconnectAttempts = 0;
        await this.attemptConnection();
    }
    async disconnect() {
        this.isManuallyDisconnected = true;
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        await this.provider.disconnect();
    }
    getHealth() {
        return this.health;
    }
    getReplayBuffer() {
        return this.replayBuffer;
    }
    async attemptConnection() {
        if (this.isManuallyDisconnected)
            return;
        try {
            this.logger.info(`Attempting to connect ${this.provider.platform}...`);
            await this.provider.connect(this.credentials);
            this.reconnectAttempts = 0; // reset on success
            this.logger.info(`Connected ${this.provider.platform}`);
        }
        catch (error) {
            this.logger.error(`Connection failed for ${this.provider.platform}`, undefined, error instanceof Error ? error : new Error(String(error)));
            this.scheduleReconnect();
        }
    }
    scheduleReconnect() {
        if (this.isManuallyDisconnected)
            return;
        this.reconnectAttempts++;
        // Exponential backoff up to 60 seconds
        const delayMs = Math.min(1000 * Math.pow(2, this.reconnectAttempts - 1), 60000);
        this.logger.warn(`Scheduling reconnect in ${delayMs}ms (Attempt ${this.reconnectAttempts})`);
        this.reconnectTimer = setTimeout(() => {
            this.attemptConnection();
        }, delayMs);
    }
    handleProviderEvent(event) {
        // Tag the event with session id before dispatch
        event.metadata.sessionId = this.sessionId;
        this.replayBuffer.push(event);
        // Broadcast to system
        this.eventBus.emitSync({
            type: 'stream:integration_event',
            payload: event,
            meta: {
                id: crypto.randomUUID(),
                timestamp: Date.now(),
                source: `StreamingSession:${this.sessionId}`
            }
        });
    }
    handleProviderHealthChange(health) {
        this.health = health;
        if (health.connectionState === 'FAILED' || health.connectionState === 'DISCONNECTED') {
            if (!this.isManuallyDisconnected && !this.reconnectTimer) {
                this.scheduleReconnect();
            }
        }
    }
}
